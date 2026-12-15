/**
 * Motor de presupuesto: escala los costes base de un destino según el modo de viaje
 * y los reparte por categorías. Reutilizado por las ideas, el resumen y la hucha.
 */
import type { Destination } from '../data/destinations'
import type { TripMode } from './rooms'

/** Multiplicadores del gasto en destino y del transporte según el modo. */
export const MODE_FACTOR: Record<TripMode, { daily: number; travel: number }> = {
  low: { daily: 0.55, travel: 0.7 },
  mid: { daily: 1, travel: 1 },
  high: { daily: 2.2, travel: 1.8 },
}

/** Reparto del gasto diario por categorías (suma 1). */
export const CATEGORY_SHARE = { lodging: 0.42, food: 0.28, local: 0.08, leisure: 0.22 } as const
export type Category = keyof typeof CATEGORY_SHARE | 'travel'

export interface Estimate {
  perPerson: number
  total: number
  breakdown: Record<Category, number>
}

/** Estimación por persona y total del grupo, redondeada a euros. */
export function estimate(dest: Pick<Destination, 'daily' | 'travel'>, mode: TripMode, days: number, people: number): Estimate {
  const f = MODE_FACTOR[mode]
  const daily = dest.daily * f.daily * Math.max(days, 1)
  const breakdown = {
    travel: Math.round(dest.travel * f.travel),
    ...(Object.fromEntries(
      Object.entries(CATEGORY_SHARE).map(([k, share]) => [k, Math.round(daily * share)]),
    ) as Record<keyof typeof CATEGORY_SHARE, number>),
  }
  const perPerson = Object.values(breakdown).reduce((a, b) => a + b, 0)
  return { perPerson, total: perPerson * Math.max(people, 1), breakdown }
}

/** Formatea euros sin decimales según el idioma. */
export const euros = (n: number, lang: string) =>
  new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
