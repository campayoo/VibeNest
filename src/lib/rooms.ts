import type { Suggestion } from '../ai/types'
import { DEFAULT_AIRPORT } from '../data/airports'
import type { Interest } from '../data/destinations'
import type { StayChoice } from '../data/stays'
import type { BaseCategory } from './budget'
import type { TripTheme } from './theme'
import { invitePath } from '../guides/slugs'
import type { Lang } from './i18n'

export type TripMode = 'low' | 'mid' | 'high'

export interface Profile {
  id: string
  name: string
  color: string
  /** Emoji de avatar opcional (sustituye a la inicial). */
  emoji?: string
  /**
   * Solo en este dispositivo (nunca se sube al viaje): ids que usaste antes como invitado en otros
   * dispositivos. Con cuenta, todos pasan a usar el mismo id y los viajes antiguos te siguen reconociendo.
   */
  aliases?: string[]
}

/** Lo que ve el grupo de un perfil: sin los datos solo locales (`aliases`). */
export const publicProfile = ({ id, name, color, emoji }: Profile): Profile => (emoji ? { id, name, color, emoji } : { id, name, color })

/** Vista completa de un viaje (meta + miembros) tal como la usa la interfaz. */
export interface Room {
  code: string
  name: string
  mode: TripMode
  createdAt: number
  members: Profile[]
  trip: Trip
}

/** Alojamiento concreto que ha encontrado el grupo. */
export interface CustomStay {
  name: string
  url?: string
  /** Precio por persona y noche (€). */
  nightly: number
}

/** Gasto adicional por persona. */
export interface Extra {
  id: string
  label: string
  amount: number
}

/** Modalidad: escapada corta, ruta con varias paradas o estancia larga (Erasmus, prácticas…). */
export type TripKind = 'getaway' | 'tour' | 'stay'
export const TRIP_KINDS: TripKind[] = ['getaway', 'tour', 'stay']

/** Parada siguiente a la principal en un viaje en ruta. */
export interface Stop {
  dest: Suggestion
  nights: number
}

/** Datos del viaje que alimentan a la IA, al presupuesto y a la habitación. */
export interface Trip {
  /** Aeropuerto de salida (IATA). */
  airport: string
  /** Fechas ISO (yyyy-mm-dd). */
  start: string
  end: string
  travelers: number
  interests: Interest[]
  /** Presupuesto máximo por persona (€), opcional. */
  budget?: number
  /** Modalidad del viaje (por defecto, escapada). */
  kind?: TripKind
  /** Destino elegido (de la lista, de las ideas o escrito a mano); en una ruta, la primera parada. */
  destination?: Suggestion
  /** Opciones de destino que el grupo vota antes de decidir (2-4). */
  candidates?: Suggestion[]
  /** Paradas siguientes (viajes en ruta). */
  stops?: Stop[]
  /** Tipo de alojamiento elegido ('custom' = uno que ha encontrado el grupo). */
  stay?: StayChoice
  /** Alojamiento propio del grupo (cuando stay === 'custom'). */
  customStay?: CustomStay
  /** Cifras del presupuesto por persona fijadas a mano (sustituyen al cálculo). */
  overrides?: Partial<Record<BaseCategory, number>>
  /** Color elegido por el grupo (sin él, el de la bandera del destino). */
  theme?: TripTheme
  /** Foto de portada elegida (URL); sin ella se busca una del destino. */
  cover?: string
  /** Gastos extra por persona añadidos por el grupo (entradas, festival, alquiler de coche…). */
  extras?: Extra[]
  /** Cierre de la votación de planes (fecha y hora local, yyyy-mm-ddThh:mm). */
  voteClose?: string
  /** Últimas ideas generadas (para no perderlas al recargar). */
  ideas?: Suggestion[]
}

/** Fecha local en ISO (yyyy-mm-dd), sin el desfase de toISOString con la zona horaria. */
export const localIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Suma días a una fecha ISO. */
export const plusDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10)

/** Primer fin de semana (viernes a domingo) a partir de dentro de `days` días. */
export function weekendAfter(days: number): Pick<Trip, 'start' | 'end'> {
  const friday = new Date()
  friday.setDate(friday.getDate() + days)
  friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7))
  const start = localIso(friday)
  return { start, end: plusDays(start, 2) }
}

/** Viaje por defecto: el primer fin de semana dentro de un mes. */
export function defaultTrip(): Trip {
  return { airport: DEFAULT_AIRPORT, ...weekendAfter(28), travelers: 4, interests: [] }
}

/** Número de días del viaje (mínimo 1). */
export const tripDays = (t: Pick<Trip, 'start' | 'end'>) =>
  Math.max(1, Math.round((Date.parse(t.end) - Date.parse(t.start)) / 86_400_000) + 1)

export const PROFILE_KEY = 'vn.profile'
export const RECENT_KEY = 'vn.recent'
export const PROFILE_COLORS = ['#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#60a5fa', '#fb923c', '#f87171', '#2dd4bf']
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Códigos nuevos de 6 caracteres; se aceptan los antiguos de 3. */
export const CODE_RE = /^NEST-[A-Z0-9]{3,6}$/

export function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return 'NEST-' + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export function loadProfile(): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null')
    // Un perfil a medias (versión antigua o editado a mano) cuenta como «sin perfil»: se vuelve a pedir el nombre.
    return p && typeof p.id === 'string' && typeof p.name === 'string' && p.name && typeof p.color === 'string' ? p : null
  } catch {
    return null
  }
}

export function saveProfile(name: string): Profile {
  const prev = loadProfile()
  const p: Profile = {
    id: prev?.id ?? crypto.randomUUID(),
    name: name.trim(),
    color: prev?.color ?? PROFILE_COLORS[Math.floor(Math.random() * PROFILE_COLORS.length)],
    emoji: prev?.emoji,
    aliases: prev?.aliases,
  }
  return updateProfile(p)
}

/** Evento con el que se enteran la cabecera y la página de perfil de que el perfil ha cambiado. */
export const PROFILE_EVENT = 'vn-profile'

/** Guarda el perfil completo (apodo, color, emoji), desde la página de perfil o desde un viaje. */
export function updateProfile(p: Profile): Profile {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)) } catch { /* sin almacenamiento: vale para esta visita */ }
  window.dispatchEvent(new Event(PROFILE_EVENT))
  return p
}

export interface RecentTrip {
  code: string
  name: string
  /** Lo justo para pintar la tarjeta en «Tus viajes» sin descargar el viaje entero. */
  city?: string
  flag?: string
  destId?: string
  cover?: string
  start?: string
  end?: string
  people?: number
  /** Última vez que se abrió o cambió (ms): ordena la lista y decide qué dispositivo tiene lo más nuevo. */
  at?: number
}

/** Evento al cambiar la lista de viajes (para la pantalla de inicio y la copia en la cuenta). */
export const RECENT_EVENT = 'vn-recent'

/** Viajes abiertos recientemente en este dispositivo (con cuenta, los de todos tus dispositivos), el último primero. */
export function loadRecent(): RecentTrip[] {
  try {
    const r = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(r) ? r : []
  } catch {
    return []
  }
}

/** Guarda (o actualiza) el viaje en la lista del dispositivo, el más reciente primero. */
export function rememberTrip(code: string, name: string, details: Omit<RecentTrip, 'code' | 'name'> = {}) {
  const list = loadRecent()
  const prev = list.find((r) => r.code === code)
  const next: RecentTrip = { code, name, ...details }
  // Volver a pintar el viaje que ya está el primero y sin cambios no hace nada (ni sube a la cuenta).
  if (prev && list[0]?.code === code && JSON.stringify({ ...prev, at: 0 }) === JSON.stringify({ ...next, at: 0 })) return
  next.at = Date.now()
  saveRecent([next, ...list.filter((r) => r.code !== code)])
}

/** Sustituye la lista entera (la fusión con la cuenta) y avisa a quien la pinta. */
export function saveRecent(list: RecentTrip[]) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 50))) } catch { /* sin espacio */ }
  window.dispatchEvent(new Event(RECENT_EVENT))
}

/** Quita un viaje de la lista de este dispositivo (el viaje sigue existiendo para el grupo). */
export function forgetTrip(code: string) {
  saveRecent(loadRecent().filter((r) => r.code !== code))
}

/** Resumen de un viaje para la lista del dispositivo. */
export const recentDetails = (room: Room): Omit<RecentTrip, 'code' | 'name'> => ({
  city: tripPlace(room.trip),
  flag: room.trip.destination?.flag,
  destId: room.trip.destination?.id,
  cover: room.trip.cover,
  start: room.trip.start,
  end: room.trip.end,
  people: room.members.length,
})

/** Nombre que se enseña: el que puso el grupo o, si no puso ninguno, el destino. */
/** Lugar del viaje para títulos: el destino o, mientras se vota, las opciones («Lisboa / Oporto»). */
export const tripPlace = (t: Pick<Trip, 'destination' | 'candidates'>) =>
  t.destination?.city ?? (t.candidates?.length ? t.candidates.map((c) => c.city).join(' / ') : undefined)

/**
 * Nombre que se enseña de un viaje: el que le puso el grupo; si no, el destino; si aún no hay destino,
 * `untitled` («Nuevo viaje») y, en último caso, el código.
 */
export const displayName = (name: string, code: string, city?: string, untitled?: string) =>
  name && name !== code ? name : city ?? untitled ?? code

/**
 * Enlace para invitar al grupo. Con un destino de la lista va a su página de invitación (vista previa con la
 * ciudad y su foto al pegarlo en WhatsApp), que reenvía al viaje; si no, directo al viaje.
 */
export function shareLink(code: string, dest?: { id?: string }, lang: Lang = 'es'): string {
  const root = `${location.origin}${location.pathname}`
  const invite = dest?.id ? invitePath({ id: dest.id }, lang) : undefined
  return invite ? `${root}${invite}#${code}` : `${root}#/sala/${code}`
}

/** Lee la ruta hash #/sala/CODIGO y devuelve el código si es válido. */
export function parseHash(hash: string): string | null {
  const m = hash.match(/^#\/sala\/([A-Z0-9-]+)/i)
  const code = m?.[1].toUpperCase()
  return code && CODE_RE.test(code) ? code : null
}

/** Noches totales del viaje. */
export const tripNights = (t: Pick<Trip, 'start' | 'end'>) => Math.max(tripDays(t) - 1, 1)

/**
 * Itinerario completo: la parada principal se queda las noches que no usan las demás (mínimo 1).
 * `overbooked` avisa si las paradas suman más noches que el viaje.
 */
export function itinerary(t: Trip): { legs: Stop[]; overbooked: boolean } {
  if (!t.destination) return { legs: [], overbooked: false }
  const stops = t.kind === 'stay' ? [] : t.stops ?? []
  const used = stops.reduce((a, s) => a + s.nights, 0)
  const total = tripNights(t)
  return { legs: [{ dest: t.destination, nights: Math.max(total - used, 1) }, ...stops], overbooked: used >= total }
}
