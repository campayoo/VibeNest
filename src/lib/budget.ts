/**
 * Motor de presupuesto: escala los costes de un destino según el estilo de viaje,
 * calcula el vuelo por distancia desde el aeropuerto de salida y usa el alojamiento elegido.
 */
import { airportByIata } from '../data/airports'
import { stayNightly, type StayType } from '../data/stays'
import { distanceKm, flightCost } from './geo'
import type { TripMode } from './rooms'

/** Multiplicadores del gasto en destino y del transporte según el estilo. */
export const MODE_FACTOR: Record<TripMode, { daily: number; travel: number }> = {
  low: { daily: 0.55, travel: 0.7 },
  mid: { daily: 1, travel: 1 },
  high: { daily: 2.2, travel: 1.8 },
}

/** Reparto del gasto diario por categorías (suma 1). */
export const CATEGORY_SHARE = { lodging: 0.42, food: 0.28, local: 0.08, leisure: 0.22 } as const
export type Category = keyof typeof CATEGORY_SHARE | 'travel'
export const CATEGORIES: Category[] = ['travel', 'lodging', 'food', 'local', 'leisure']

export interface Estimate {
  perPerson: number
  total: number
  breakdown: Record<Category, number>
}

/** Lo mínimo que hace falta de un destino para presupuestarlo. */
export interface Costable {
  daily: number
  lat?: number
  lon?: number
}

export interface EstimateInput {
  mode: TripMode
  days: number
  people: number
  airport: string
  stay?: StayType
}

/** Vuelo ida y vuelta por persona en modo Equilibrado (sin coordenadas: valor medio europeo). */
export function baseFlight(dest: Costable, airport: string): number {
  if (dest.lat === undefined || dest.lon === undefined) return 150
  return flightCost(distanceKm(airportByIata(airport), { lat: dest.lat, lon: dest.lon }))
}

/** Estimación por persona y total del grupo, redondeada a euros. */
export function estimate(dest: Costable, { mode, days, people, airport, stay }: EstimateInput): Estimate {
  const f = MODE_FACTOR[mode]
  const d = Math.max(days, 1)
  const daily = dest.daily * f.daily * d
  const share = (k: keyof typeof CATEGORY_SHARE) => Math.round(daily * CATEGORY_SHARE[k])
  const breakdown: Record<Category, number> = {
    travel: Math.round(baseFlight(dest, airport) * f.travel),
    // Con alojamiento elegido se usa su precio real orientativo por noche.
    lodging: stay ? stayNightly(dest.daily, stay) * Math.max(d - 1, 1) : share('lodging'),
    food: share('food'),
    local: share('local'),
    leisure: share('leisure'),
  }
  const perPerson = Object.values(breakdown).reduce((a, b) => a + b, 0)
  return { perPerson, total: perPerson * Math.max(people, 1), breakdown }
}

/** Formatea euros sin decimales según el idioma. */
export const euros = (n: number, lang: string) =>
  new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
