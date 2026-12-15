/** Paleta de la carcasa de la habitación (suelo, paredes, molduras) según el modo de viaje. */
import type { TripMode } from '../lib/rooms'
import type { FloorKind } from './materials'

export interface RoomTheme {
  floor: string
  wall: string
  accentWall: string
  trim: string
  /** Acabado del suelo (por defecto, tarima). */
  floorKind?: FloorKind
}

/** Hostal (gris, práctico) · Equilibrado (cálido) · Ático (crema y madera oscura). */
export const THEMES: Record<TripMode, RoomTheme> = {
  low: { floor: '#9c9387', wall: '#d9d6d0', accentWall: '#b8c4cc', trim: '#e7e5e1' },
  mid: { floor: '#c8a27a', wall: '#ece6dc', accentWall: '#d9cfc2', trim: '#f7f4ef' },
  high: { floor: '#6b4a33', wall: '#f3ede3', accentWall: '#2f3b3a', trim: '#c9a86a' },
}

export const DEFAULT_THEME = THEMES.mid
