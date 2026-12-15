/**
 * Motor de presupuesto: escala los costes de un destino según el estilo de viaje,
 * calcula el vuelo por distancia desde el aeropuerto de salida y usa el alojamiento elegido.
 */
import { airportByIata } from '../data/airports'
import { stayNightly, type StayChoice } from '../data/stays'
import { distanceKm, flightCost } from './geo'
import { itinerary, tripDays, type CustomStay, type Extra, type Trip, type TripMode } from './rooms'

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
  /** Solo en estancias largas: coste por persona y mes sin el vuelo. */
  monthly?: number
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
  return finish(computed, people, overrides, extras)
}

/** Formatea euros sin decimales según el idioma. */
export const euros = (n: number, lang: string) =>
  new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/** Convierte lo que escribe el usuario («45», «45,5») en euros enteros ≥ 0; null si no es un número. */
export function parseEuros(text: string): number | null {
  const n = Number(text.replace(',', '.').replace(/[^\d.]/g, ''))
  return Number.isFinite(n) && text.trim() !== '' ? Math.max(0, Math.round(n)) : null
}

/** Aplica cifras fijadas a mano y gastos extra a un desglose calculado. */
function finish(computed: Record<BaseCategory, number>, people: number, overrides: Trip['overrides'] = {}, extras: Extra[] = []): Estimate {
  const breakdown = { extra: extras.reduce((a, x) => a + x.amount, 0) } as Record<Category, number>
  for (const c of BASE_CATEGORIES) breakdown[c] = overrides[c] ?? computed[c]
  const perPerson = Object.values(breakdown).reduce((a, b) => a + b, 0)
  return { perPerson, total: perPerson * Math.max(people, 1), breakdown }
}

/** Ida (sin vuelta) entre dos puntos, según el estilo: la mitad de un ida y vuelta. */
type Place = { lat?: number; lon?: number }
const oneWay = (a: Place, b: Place, mode: TripMode) =>
  a.lat === undefined || b.lat === undefined || a.lon === undefined || b.lon === undefined
    ? 75
    : Math.round((flightCost(distanceKm({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon })) / 2) * MODE_FACTOR[mode].travel)

/**
 * Coste de una estancia larga (Erasmus, prácticas) por persona y mes, a partir del gasto diario de la ciudad:
 * habitación en piso compartido + suministros, súper, abono de transporte y ocio. Calibrado con Florencia
 * (85-90 €/día) ≈ 480 € de habitación y ~1050 €/mes en total.
 */
export function monthlyCost(daily: number, mode: TripMode) {
  const f = mode === 'low' ? 0.85 : mode === 'high' ? 1.5 : 1
  return {
    lodging: Math.round((daily * 5.5 + 60) * f), // alquiler + luz/agua/internet
    food: Math.round(daily * 2.6 * f),
    local: Math.round(Math.min(daily * 0.45, 60)),
    leisure: Math.round(daily * 2.4 * f),
  }
}

/**
 * Presupuesto completo del viaje según su modalidad:
 * - escapada: un destino (estimate);
 * - ruta: suma por parada (noches × alojamiento, días × gasto) + vuelos origen → paradas → origen;
 * - estancia: meses × coste mensual + vuelo de ida y vuelta.
 */
export function estimateTrip(trip: Trip, mode: TripMode): Estimate | null {
  const dest = trip.destination
  if (!dest) return null
  const people = trip.travelers
  const origin = airportByIata(trip.airport)

  if (trip.kind === 'stay') {
    const months = Math.max(tripDays(trip) / 30.4, 0.5)
    const m = monthlyCost(dest.daily, mode)
    const est = finish({
      travel: Math.round(baseFlight(dest, trip.airport) * MODE_FACTOR[mode].travel),
      lodging: Math.round(m.lodging * months),
      food: Math.round(m.food * months),
      local: Math.round(m.local * months),
      leisure: Math.round(m.leisure * months),
    }, people, trip.overrides, trip.extras)
    return { ...est, monthly: Math.round((est.perPerson - est.breakdown.travel) / months) }
  }

  const { legs } = itinerary(trip)
  if (legs.length === 1) {
    return estimate(dest, { mode, days: tripDays(trip), people, ...trip })
  }
  const f = MODE_FACTOR[mode]
  const computed: Record<BaseCategory, number> = { travel: 0, lodging: 0, food: 0, local: 0, leisure: 0 }
  const points: Place[] = [origin, ...legs.map((l) => l.dest), origin]
  for (let i = 0; i < points.length - 1; i++) computed.travel += oneWay(points[i], points[i + 1], mode)
  legs.forEach(({ dest: d, nights }, i) => {
    const days = nights + (i === legs.length - 1 ? 1 : 0)
    const spend = d.daily * f.daily * days
    // El alojamiento elegido se aplica a todas las paradas (el «propio» solo a la principal).
    const nightly = trip.stay === 'custom' ? (i === 0 ? trip.customStay?.nightly : undefined) : trip.stay ? stayNightly(d.daily, trip.stay) : undefined
    computed.lodging += nightly !== undefined ? nightly * nights : Math.round(spend * CATEGORY_SHARE.lodging)
    computed.food += Math.round(spend * CATEGORY_SHARE.food)
    computed.local += Math.round(spend * CATEGORY_SHARE.local)
    computed.leisure += Math.round(spend * CATEGORY_SHARE.leisure)
  })
  return finish(computed, people, trip.overrides, trip.extras)
}
