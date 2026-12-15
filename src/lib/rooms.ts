import type { Interest } from '../data/destinations'
import type { Suggestion } from '../ai/types'

export type TripMode = 'low' | 'mid' | 'high'

export interface Profile {
  id: string
  name: string
  color: string
}

export interface Room {
  code: string
  name: string
  mode: TripMode
  createdAt: number
  members: Profile[]
  trip: Trip
}

/** Datos del viaje que alimentan a la IA, al presupuesto y a la habitación. */
export interface Trip {
  origin: string
  /** Fechas ISO (yyyy-mm-dd). */
  start: string
  end: string
  travelers: number
  interests: Interest[]
  /** Presupuesto máximo por persona (€), opcional. */
  budget?: number
  /** Destino elegido entre las ideas. */
  destination?: Suggestion
  /** Últimas ideas generadas (para no perderlas al recargar). */
  ideas?: Suggestion[]
}

/** Viaje por defecto: un fin de semana largo dentro de un mes. */
export function defaultTrip(): Trip {
  const day = 86_400_000
  const iso = (d: number) => new Date(Date.now() + d * day).toISOString().slice(0, 10)
  return { origin: 'Madrid', start: iso(30), end: iso(34), travelers: 4, interests: ['culture', 'food'] }
}

/** Número de días del viaje (mínimo 1). */
export const tripDays = (t: Pick<Trip, 'start' | 'end'>) =>
  Math.max(1, Math.round((Date.parse(t.end) - Date.parse(t.start)) / 86_400_000) + 1)

const PROFILE_KEY = 'vn.profile'
const ROOMS_KEY = 'vn.rooms'
const COLORS = ['#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#60a5fa', '#fb923c']
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const CODE_RE = /^NEST-[A-Z0-9]{3}$/

export function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(3))
  return 'NEST-' + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export function loadProfile(): Profile | null {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null')
  } catch {
    return null
  }
}

export function saveProfile(name: string): Profile {
  const prev = loadProfile()
  const p: Profile = {
    id: prev?.id ?? crypto.randomUUID(),
    name: name.trim(),
    color: prev?.color ?? COLORS[Math.floor(Math.random() * COLORS.length)],
  }
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
  return p
}

export function loadRooms(): Room[] {
  try {
    const r = JSON.parse(localStorage.getItem(ROOMS_KEY) ?? '[]')
    return Array.isArray(r) ? r : []
  } catch {
    return []
  }
}

export function saveRoom(room: Room) {
  const rooms = loadRooms().filter((r) => r.code !== room.code)
  localStorage.setItem(ROOMS_KEY, JSON.stringify([room, ...rooms].slice(0, 12)))
}

/** Une al perfil a la sala (creándola en local si llega por enlace/código). */
export function joinRoom(code: string, me: Profile, hint?: { name?: string; mode?: TripMode }): Room {
  const existing = loadRooms().find((r) => r.code === code)
  const room: Room = existing ?? {
    code,
    name: hint?.name || code,
    mode: hint?.mode ?? 'mid',
    createdAt: Date.now(),
    members: [],
    trip: defaultTrip(),
  }
  room.trip ??= defaultTrip() // salas creadas antes del Sprint 5
  if (!room.members.some((m) => m.id === me.id)) room.members.push(me)
  else room.members = room.members.map((m) => (m.id === me.id ? me : m))
  saveRoom(room)
  return room
}

export function shareLink(room: Room): string {
  const q = new URLSearchParams({ n: room.name, m: room.mode })
  return `${location.origin}${location.pathname}#/sala/${room.code}?${q}`
}

/** Datos de una invitación leídos del enlace compartido. */
export interface Invite {
  code: string
  name?: string
  mode?: TripMode
}

/** Lee la ruta hash: #/sala/CODE?n=..&m=.. */
export function parseHash(hash: string): Invite | null {
  const m = hash.match(/^#\/sala\/([A-Z0-9-]+)(?:\?(.*))?$/i)
  if (!m) return null
  const code = m[1].toUpperCase()
  if (!CODE_RE.test(code)) return null
  const q = new URLSearchParams(m[2] ?? '')
  const mode = q.get('m')
  return {
    code,
    name: q.get('n') ?? undefined,
    mode: mode === 'low' || mode === 'mid' || mode === 'high' ? mode : undefined,
  }
}
