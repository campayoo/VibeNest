/**
 * Preferencias personales que viajan con la cuenta: idioma, modo claro/oscuro, tu presupuesto secreto
 * de cada viaje y las cartas que descartaste al deslizar.
 *
 * Cada una sigue en su propia clave de localStorage (index.html y las guías estáticas leen `vn.lang` y
 * `vn.scheme` antes de arrancar React). Aquí solo se añade la hora de cada cambio (`vn.prefsAt`), para que
 * al fusionar con la cuenta gane, clave a clave, el cambio más reciente de cualquier dispositivo.
 */

/** Claves exactas y prefijos (una clave por viaje) que se guardan en la cuenta. */
const KEYS = ['vn.lang', 'vn.scheme']
const PREFIXES = ['vn.secret.', 'vn.swiped.']
const STAMPS = 'vn.prefsAt'

/** Cambio hecho en este dispositivo: la cuenta lo sube. */
export const PREFS_EVENT = 'vn-prefs'
/** Cambio llegado de la cuenta: la interfaz lo aplica (idioma, tema). */
export const PREFS_REMOTE_EVENT = 'vn-prefs-remote'

/** Una preferencia con la hora (ms) en que se cambió. */
export interface Pref {
  v: string
  at: number
}

const isSynced = (k: string) => KEYS.includes(k) || PREFIXES.some((p) => k.startsWith(p))

function stamps(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(STAMPS) ?? '{}')
    return s && typeof s === 'object' ? s : {}
  } catch {
    return {}
  }
}

/** Guarda una preferencia en el dispositivo (si cambia) y avisa para subirla a la cuenta. */
export function writePref(key: string, value: string) {
  if (localStorage.getItem(key) === value) return
  try {
    localStorage.setItem(key, value)
    localStorage.setItem(STAMPS, JSON.stringify({ ...stamps(), [key]: Date.now() }))
  } catch { /* sin espacio: vale para esta visita */ }
  window.dispatchEvent(new Event(PREFS_EVENT))
}

/** Todas las preferencias de este dispositivo con su hora (0 = de antes de existir la cuenta: pierde ante la nube). */
export function readPrefs(): Record<string, Pref> {
  const at = stamps()
  const out: Record<string, Pref> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!
    if (isSynced(k)) out[k] = { v: localStorage.getItem(k)!, at: at[k] ?? 0 }
  }
  return out
}

/**
 * Fusiona las de la cuenta con las de aquí (gana la más reciente de cada clave), aplica en el
 * dispositivo lo que llegó de fuera y devuelve el resultado completo para guardarlo en la cuenta.
 */
export function mergePrefs(remote: Record<string, Pref>): { merged: Record<string, Pref>; changedHere: boolean } {
  const local = readPrefs()
  const merged = { ...local }
  const at = stamps()
  let changedHere = false
  for (const [k, r] of Object.entries(remote)) {
    if (!isSynced(k) || typeof r?.v !== 'string' || typeof r.at !== 'number') continue
    const l = local[k]
    if (l && l.at >= r.at) continue
    merged[k] = r
    if (l?.v === r.v) continue
    try { localStorage.setItem(k, r.v) } catch { /* sin espacio */ }
    at[k] = r.at
    changedHere = true
  }
  if (changedHere) {
    try { localStorage.setItem(STAMPS, JSON.stringify(at)) } catch { /* sin espacio */ }
    window.dispatchEvent(new Event(PREFS_REMOTE_EVENT))
  }
  return { merged, changedHere }
}
