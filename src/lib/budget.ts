/**
 * Motor de presupuesto: escala los costes de un destino según el estilo de viaje,
 * calcula el vuelo por distancia desde el aeropuerto de salida y usa el alojamiento elegido.
 */
import { airportByIata } from '../data/airports'
import { stayNightly, type StayChoice } from '../data/stays'
import { distanceKm, flightCost } from './geo'
import type { CustomStay, Extra, TripMode } from './rooms'

/** Multiplicadores del gasto en destino y del transporte según el estilo. */
export const MODE_FACTOR: Record<TripMode, { daily: number; travel: number }> = {
  low: { daily: 0.55, travel: 0.7 },
  mid: { daily: 1, travel: 1 },
  high: { daily: 2.2, travel: 1.8 },
}

/** Reparto del gasto diario por categorías (suma 1). */
export const CATEGORY_SHARE = { lodging: 0.42, food: 0.28, local: 0.08, leisure: 0.22 } as const
/** Categorías calculadas (se pueden fijar a mano) y 'extra' = suma de gastos añadidos por el grupo. */
export type BaseCategory = keyof typeof CATEGORY_SHARE | 'travel'
export type Category = BaseCategory | 'extra'
export const BASE_CATEGORIES: BaseCategory[] = ['travel', 'lodging', 'food', 'local', 'leisure']
export const CATEGORIES: Category[] = [...BASE_CATEGORIES, 'extra']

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
  stay?: StayChoice
  customStay?: CustomStay
  overrides?: Partial<Record<BaseCategory, number>>
  extras?: Extra[]
}

/** Vuelo ida y vuelta por persona en modo Equilibrado (sin coordenadas: valor medio europeo). */
export function baseFlight(dest: Costable, airport: string): number {
  if (dest.lat === undefined || dest.lon === undefined) return 150
  return flightCost(distanceKm(airportByIata(airport), { lat: dest.lat, lon: dest.lon }))
}

/** Estimación por persona y total del grupo, redondeada a euros. */
export function estimate(dest: Costable, { mode, days, people, airport, stay, customStay, overrides = {}, extras = [] }: EstimateInput): Estimate {
  const f = MODE_FACTOR[mode]
  const d = Math.max(days, 1)
  const daily = dest.daily * f.daily * d
  const share = (k: keyof typeof CATEGORY_SHARE) => Math.round(daily * CATEGORY_SHARE[k])
  const nights = Math.max(d - 1, 1)
  // Con alojamiento elegido se usa su precio por noche (orientativo o el que ha puesto el grupo).
  const nightly = stay === 'custom' ? customStay?.nightly : stay ? stayNightly(dest.daily, stay) : undefined
  const computed: Record<BaseCategory, number> = {
    travel: Math.round(baseFlight(dest, airport) * f.travel),
    lodging: nightly !== undefined ? nightly * nights : share('lodging'),
    food: share('food'),
    local: share('local'),
    leisure: share('leisure'),
  }
  const breakdown = { extra: extras.reduce((a, x) => a + x.amount, 0) } as Record<Category, number>
  for (const c of BASE_CATEGORIES) breakdown[c] = overrides[c] ?? computed[c]
  const perPerson = Object.values(breakdown).reduce((a, b) => a + b, 0)
  return { perPerson, total: perPerson * Math.max(people, 1), breakdown }
}

/** Formatea euros sin decimales según el idioma. */
export const euros = (n: number, lang: string) =>
  new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/** Convierte lo que escribe el usuario («45», «45,5») en euros enteros ≥ 0; null si no es un número. */
export function parseEuros(text: string): number | null {
  const n = Number(text.replace(',', '.').replace(/[^\d.]/g, ''))
  return Number.isFinite(n) && text.trim() !== '' ? Math.max(0, Math.round(n)) : null
}
