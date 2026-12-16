/**
 * Cuenta ⇄ dispositivo: con la sesión iniciada, todo lo personal vive también en la cuenta y es lo
 * mismo en el móvil y en el ordenador.
 *
 *  - Perfil (apodo, color, emoji) y tu id de miembro: el mismo en todos los dispositivos, así en cada
 *    viaje eres una sola persona. Los ids que usaste como invitado quedan como `aliases`.
 *  - «Tus viajes» con su tarjeta (ciudad, bandera, fechas) y en el mismo orden.
 *  - «Mi mundo» (lib/world.ts) y preferencias (lib/prefs.ts: idioma, tema, presupuesto secreto…).
 *
 * Cómo: todo se guarda primero en el dispositivo (la app funciona igual sin cuenta o sin conexión) y se
 * fusiona con la cuenta al entrar, al volver a la app (foco, pestaña visible, vuelve la conexión) y tras
 * cada cambio local. En la fusión no se pierde nada: lo de invitado se suma a la cuenta y, si algo
 * cambió en los dos sitios, gana el cambio más reciente.
 */
import { mergePrefs, PREFS_EVENT, type Pref } from '../lib/prefs'
import { loadProfile, loadRecent, PROFILE_EVENT, RECENT_EVENT, saveRecent, updateProfile, type Profile, type RecentTrip } from '../lib/rooms'
import { syncVisits } from '../lib/world'
import { getBook, patchBook } from './syncBook'
import { supabase } from './supabase'

let uid: string | null = null
/** true mientras se aplica en el dispositivo lo que llega de la cuenta (no hay que volver a subirlo). */
let applying = false
let lastPull = 0
const MAX_ALIASES = 20

/** Aplica en el dispositivo sin que cuente como cambio local. */
function quietly(fn: () => void) {
  applying = true
  try { fn() } finally { applying = false }
}

/** Debounce por tarea: muchos cambios seguidos (escribir un nombre) se suben de una vez. */
const timers = new Map<string, ReturnType<typeof setTimeout>>()
function later(key: string, fn: () => Promise<unknown>, ms = 800) {
  clearTimeout(timers.get(key))
  timers.set(key, setTimeout(() => void fn().catch(() => { /* sin conexión: se reintenta al volver */ }), ms))
}

/* ───────── Perfil ───────── */

interface ProfileRow {
  name: string
  color: string
  emoji: string | null
  updated_at: string
  member_id: string | null
  member_aliases: string[] | null
  prefs: Record<string, Pref> | null
}

const uniq = (xs: string[], not: string) => [...new Set(xs)].filter((x) => x && x !== not).slice(-MAX_ALIASES)

async function pushProfileNow() {
  const p = loadProfile()
  if (!supabase || !uid || !p) return
  const at = getBook(uid).profileAt || Date.now()
  await supabase.from('profiles').upsert({
    id: uid, name: p.name, color: p.color, emoji: p.emoji ?? null,
    member_id: p.id, member_aliases: p.aliases ?? [], updated_at: new Date(at).toISOString(),
  })
}

/**
 * Fusiona el perfil. Identidad: si la cuenta ya tiene id de miembro, este dispositivo pasa a usarlo y
 * guarda el suyo de invitado como alias (sus viajes le siguen reconociendo); si no, la cuenta adopta el
 * de este dispositivo. Apodo, color y emoji: gana el cambio más reciente.
 */
async function syncProfile(row: ProfileRow | null) {
  if (!uid) return
  const local = loadProfile()
  const book = getBook(uid)
  const remoteAt = row?.updated_at ? Date.parse(row.updated_at) : 0
  const memberId = row?.member_id || local?.id
  if (!memberId) return // ni perfil aquí ni en la cuenta: nada que fusionar

  const base: Profile | null = row?.name && (!local || remoteAt > book.profileAt)
    ? { id: memberId, name: row.name, color: row.color, emoji: row.emoji ?? undefined }
    : local
  if (!base) return
  const aliases = uniq([...(row?.member_aliases ?? []), ...(local?.aliases ?? []), ...(local ? [local.id] : [])], memberId)
  const next: Profile = { ...base, id: memberId, ...(aliases.length ? { aliases } : {}) }
  if (JSON.stringify(next) !== JSON.stringify(local)) quietly(() => updateProfile(next))

  const stale = !row?.member_id || !row.name || book.profileAt > remoteAt
    || JSON.stringify(row.member_aliases ?? []) !== JSON.stringify(aliases)
  if (stale) await pushProfileNow()
}

/* ───────── Preferencias ───────── */

async function syncPrefs(remote: Record<string, Pref> | null) {
  if (!supabase || !uid) return
  const { merged } = mergePrefs(remote ?? {})
  if (JSON.stringify(merged) !== JSON.stringify(remote ?? {})) await supabase.from('profiles').upsert({ id: uid, prefs: merged })
}

const pushPrefs = () => later('prefs', async () => {
  if (!supabase || !uid) return
  // Se lee primero la de la cuenta: otro dispositivo pudo cambiar otra clave mientras tanto.
  const { data } = await supabase.from('profiles').select('prefs').eq('id', uid).maybeSingle()
  await syncPrefs((data?.prefs as Record<string, Pref> | null) ?? null)
})

/* ───────── Viajes ───────── */

interface TripRow {
  code: string
  name: string
  details: Omit<RecentTrip, 'code' | 'name' | 'at'> | null
  opened_at: string
}

function toRow({ code, name, at, ...details }: RecentTrip) {
  // La columna admite 2 KB: una portada muy larga (enlace propio) no cabe y se queda solo en el dispositivo.
  if (JSON.stringify(details).length > 1800) delete details.cover
  return { code, name: name.slice(0, 60), details, opened_at: new Date(at ?? Date.now()).toISOString() }
}
const fromRow = (r: TripRow): RecentTrip => ({ ...(r.details ?? {}), code: r.code, name: r.name, at: Date.parse(r.opened_at) })
const byRecent = (a: RecentTrip, b: RecentTrip) => (b.at ?? 0) - (a.at ?? 0)

/** Lo último que se sabe que está en la cuenta, por código (para subir solo lo que cambia). */
let tripsInCloud = new Map<string, string>()

/** Fusiona «Tus viajes»: une ambas listas, quita los que se quitaron en otro dispositivo y sube lo nuevo de aquí. */
async function syncTrips() {
  if (!supabase || !uid) return
  const { data, error } = await supabase.from('user_trips').select('code,name,details,opened_at')
  if (error) return
  const merged = new Map((data as TripRow[]).map((r) => [r.code, fromRow(r)]))
  const known = new Set(getBook(uid).trips)
  const up: RecentTrip[] = []
  for (const l of loadRecent()) {
    const r = merged.get(l.code)
    if (!r && known.has(l.code)) continue // se quitó en otro dispositivo
    if (!r || (l.at ?? 0) > (r.at ?? 0)) {
      merged.set(l.code, l)
      up.push(l)
    }
  }
  const list = [...merged.values()].sort(byRecent)
  if (JSON.stringify(list) !== JSON.stringify(loadRecent())) quietly(() => saveRecent(list))
  const res = up.length ? await supabase.from('user_trips').upsert(up.map(toRow)) : { error: null }
  const inCloud = res.error ? list.filter((t) => !up.includes(t)) : list
  tripsInCloud = new Map(inCloud.map((t) => [t.code, JSON.stringify(toRow(t))]))
  patchBook(uid, { trips: inCloud.map((t) => t.code) })
}

/** Tras un cambio local en la lista: sube lo nuevo o cambiado y borra de la cuenta lo que quitaste. */
const pushTrips = () => later('trips', async () => {
  if (!supabase || !uid) return
  const list = loadRecent()
  const rows = list.map(toRow).filter((r) => tripsInCloud.get(r.code) !== JSON.stringify(r))
  const gone = [...tripsInCloud.keys()].filter((c) => !list.some((t) => t.code === c))
  if (rows.length) {
    const { error } = await supabase.from('user_trips').upsert(rows)
    if (!error) for (const r of rows) tripsInCloud.set(r.code, JSON.stringify(r))
  }
  if (gone.length) {
    const { error } = await supabase.from('user_trips').delete().in('code', gone)
    if (!error) for (const c of gone) tripsInCloud.delete(c)
  }
  patchBook(uid, { trips: [...tripsInCloud.keys()] })
})

/* ───────── Ciclo ───────── */

let running: Promise<void> | null = null

/** Fusión completa con la cuenta (como mucho una a la vez y no más de una cada 5 s salvo `force`). */
export function pullAccount(force = false): Promise<void> {
  if (!supabase || !uid) return Promise.resolve()
  if (running) return running
  if (!force && Date.now() - lastPull < 5000) return Promise.resolve()
  lastPull = Date.now()
  const id = uid
  running = (async () => {
    const { data } = await supabase!.from('profiles')
      .select('name,color,emoji,updated_at,member_id,member_aliases,prefs').eq('id', id).maybeSingle()
    const row = (data as ProfileRow | null) ?? null
    await syncProfile(row)
    await syncPrefs(row?.prefs ?? null)
    await Promise.all([syncTrips(), syncVisits()])
  })().catch(() => { /* sin conexión: se reintenta al volver */ }).finally(() => { running = null })
  return running
}

/** Empieza a sincronizar con esta cuenta (al iniciar sesión o al abrir la app con sesión). */
export function startAccountSync(userId: string) {
  if (uid === userId) return pullAccount()
  uid = userId
  tripsInCloud = new Map()
  return pullAccount(true)
}

/** Deja de sincronizar (al cerrar sesión): lo del dispositivo se queda como invitado. */
export function stopAccountSync() {
  uid = null
  for (const t of timers.values()) clearTimeout(t)
  timers.clear()
}

// Cambios hechos aquí → cuenta.
window.addEventListener(PROFILE_EVENT, () => {
  if (applying || !uid) return
  patchBook(uid, { profileAt: Date.now() })
  later('profile', pushProfileNow)
})
window.addEventListener(RECENT_EVENT, () => { if (!applying && uid) pushTrips() })
window.addEventListener(PREFS_EVENT, () => { if (uid) pushPrefs() })

// Cambios hechos en otro dispositivo → aquí, en cuanto vuelves a la app.
const onReturn = () => { if (document.visibilityState === 'visible') void pullAccount() }
window.addEventListener('focus', onReturn)
window.addEventListener('online', onReturn)
document.addEventListener('visibilitychange', onReturn)

// Por si quedan las dos abiertas a la vez (móvil al lado del ordenador): un repaso cada minuto.
setInterval(onReturn, 60_000)
