/** Tipos compartidos por los motores de ideas (IA remota y motor local). */
import type { Interest, Region } from '../data/destinations'
import type { Lang } from '../lib/i18n'
import type { TripMode } from '../lib/rooms'

/** Un destino (de la lista o propuesto por la IA), ya en el idioma de la interfaz. */
export interface Suggestion {
  id: string
  city: string
  country: string
  flag: string
  region?: Region
  /** Por qué encaja con el grupo (una frase). */
  why: string
  /** Gasto diario por persona en destino, modo Equilibrado (€). */
  daily: number
  lat?: number
  lon?: number
  iata?: string
  tags: Interest[]
  ideas: string[]
}

export interface IdeasRequest {
  lang: Lang
  mode: TripMode
  /** Aeropuerto de salida (IATA). */
  airport: string
  start: string
  end: string
  travelers: number
  interests: Interest[]
  budget?: number
  /** Texto libre del grupo ("algo con playa y fiesta, nada de frío"). */
  wish?: string
}

export interface IdeasResult {
  source: 'ai' | 'local'
  suggestions: Suggestion[]
}
