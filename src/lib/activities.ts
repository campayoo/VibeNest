/**
 * Actividades del viaje (la «pizarra»): ideas propuestas para cada ciudad, las que añade el grupo,
 * su reparto por días y los votos. Todo se rellena solo y todo se puede editar.
 */
import type { Suggestion } from '../ai/types'
import type { Interest } from '../data/destinations'
import type { Lang } from './i18n'
import { itinerary, tripDays, type Trip } from './rooms'

export type ActCat = 'sight' | 'food' | 'night' | 'nature' | 'tour' | 'beach' | 'snow' | 'other'
export const ACT_CATS: ActCat[] = ['sight', 'tour', 'food', 'night', 'nature', 'beach', 'snow', 'other']
export const CAT_EMOJI: Record<ActCat, string> = {
  sight: '🏛️', tour: '🚶', food: '🍽️', night: '🍸', nature: '🥾', beach: '🏖️', snow: '⛷️', other: '✨',
}

/** Momento del día. */
export type Slot = 'am' | 'pm' | 'night'
export const SLOTS: Slot[] = ['am', 'pm', 'night']

export interface Activity {
  id: string
  title: string
  cat: ActCat
  /** Ciudad donde se hace (en rutas, para proponer el día adecuado). */
  city?: string
  /** Precio orientativo por persona (€). */
  price?: number
  /** Duración aproximada (horas). */
  hours?: number
  /** Día del viaje (0 = primero); sin día = en la lista de ideas. */
  day?: number
  slot?: Slot
  note?: string
  url?: string
  done?: boolean
  /** Quién la añadió (id de miembro). */
  by: string
  created: number
}

/** Propuesta todavía no añadida a la pizarra. */
export type ActDraft = Omit<Activity, 'id' | 'by' | 'created'>

type Template = [when: Interest | 'any', cat: ActCat, es: string, en: string, price: number, hours: number]

/**
 * Plantillas que funcionan en cualquier ciudad; el precio base (modo Equilibrado, ciudad de 70 €/día)
 * se ajusta al coste de vida del destino.
 */
const TEMPLATES: Template[] = [
  ['any', 'tour', 'Free tour por el centro de {c}', 'Free walking tour of {c}', 0, 2.5],
  ['any', 'sight', 'Mirador al atardecer', 'Sunset viewpoint', 0, 1.5],
  ['any', 'food', 'Mercado local y comida típica', 'Local market and typical food', 20, 2],
  ['culture', 'sight', 'Museo imprescindible de {c}', 'Must-see museum in {c}', 15, 2.5],
  ['culture', 'sight', 'Casco antiguo y monumentos', 'Old town and landmarks', 10, 3],
  ['city', 'tour', 'Barrio con encanto a pie', 'Charming neighbourhood on foot', 0, 2],
  ['city', 'tour', 'Tour en bici por {c}', 'Bike tour of {c}', 25, 3],
  ['food', 'food', 'Tour gastronómico', 'Food tour', 50, 3],
  ['food', 'food', 'Cena en un restaurante típico', 'Dinner at a traditional restaurant', 30, 2],
  ['party', 'night', 'Ruta de bares por la zona de fiesta', 'Bar crawl in the nightlife area', 20, 4],
  ['party', 'night', 'Discoteca o club conocido', 'Well-known club night', 25, 5],
  ['beach', 'beach', 'Día de playa', 'Beach day', 0, 5],
  ['beach', 'beach', 'Kayak o paddle surf', 'Kayak or paddle board', 30, 2],
  ['nature', 'nature', 'Ruta de senderismo cerca de {c}', 'Hike near {c}', 0, 4],
  ['nature', 'nature', 'Excursión de un día a la naturaleza', 'Day trip into nature', 45, 8],
  ['adventure', 'nature', 'Actividad de aventura (rafting, buggy…)', 'Adventure activity (rafting, buggy…)', 60, 3],
  ['snow', 'snow', 'Día de esquí: forfait + alquiler', 'Ski day: pass + rental', 80, 7],
  ['snow', 'snow', 'Paseo con raquetas de nieve', 'Snowshoe walk', 35, 3],
]

const round5 = (n: number) => Math.round(n / 5) * 5

/** Ideas para una ciudad: las del destino (si es de la lista) + plantillas según sus intereses. */
export function suggestionsFor(dest: Suggestion, lang: Lang): ActDraft[] {
  const k = dest.daily / 70
  const own: ActDraft[] = dest.ideas.map((title) => ({ title, cat: 'sight', city: dest.city }))
  const tags = new Set<Interest | 'any'>(['any', ...dest.tags])
  const generic = TEMPLATES.filter(([when]) => tags.has(when)).map(([, cat, es, en, price, hours]) => ({
    title: (lang === 'es' ? es : en).replace('{c}', dest.city),
    cat,
    city: dest.city,
    price: price ? round5(price * k) || 5 : 0,
    hours,
  }))
  return [...own, ...generic]
}

/** Ideas para todas las ciudades del viaje, sin las que ya están en la pizarra. */
export function tripSuggestions(trip: Trip, taken: Activity[], lang: Lang): ActDraft[] {
  const titles = new Set(taken.map((a) => a.title.toLowerCase()))
  return itinerary(trip).legs.flatMap((l) => suggestionsFor(l.dest, lang)).filter((d) => !titles.has(d.title.toLowerCase()))
}

/** Días del viaje con su fecha y la ciudad donde se duerme ese día (en rutas). */
export function tripCalendar(trip: Trip): Array<{ date: Date; city?: string }> {
  const legs = itinerary(trip).legs
  const start = new Date(trip.start + 'T12:00:00')
  const cityOf = (d: number) => {
    let nights = 0
    return legs.find((l) => d < (nights += l.nights))?.dest.city ?? legs.at(-1)?.dest.city
  }
  return Array.from({ length: tripDays(trip) }, (_, d) => ({ date: new Date(start.getTime() + d * 86_400_000), city: cityOf(d) }))
}

/** Orden dentro de un día: mañana, tarde, noche; luego por hora de creación. */
export const bySlot = (a: Activity, b: Activity) =>
  SLOTS.indexOf(a.slot ?? 'pm') - SLOTS.indexOf(b.slot ?? 'pm') || a.created - b.created

/** Enlaces útiles: ver en el mapa y buscar entradas. */
export const mapsUrl = (a: Pick<Activity, 'title' | 'city'>) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.title} ${a.city ?? ''}`.trim())}`
export const ticketsUrl = (a: Pick<Activity, 'title' | 'city'>, lang: Lang) =>
  `https://www.getyourguide.${lang === 'es' ? 'es' : 'com'}/s/?q=${encodeURIComponent(`${a.city ?? ''} ${a.title}`.trim())}`

/** Gasto previsto en actividades por persona. */
export const plannedSpend = (acts: Activity[]) => acts.reduce((s, a) => s + (a.price ?? 0), 0)

/** Horas de actividades que caben en un día sin agobiar. */
const DAY_HOURS = 8

/**
 * Propone día y momento para las actividades sin día (ya ordenadas por preferencia):
 * cada una va al día menos cargado de su ciudad (así se reparten), la noche a la noche y el resto a mañana o tarde.
 */
export function autoSchedule(pending: Activity[], byDay: Activity[][], calendar: Array<{ city?: string }>): Activity[] {
  const load = byDay.map((d) => d.reduce((h, a) => h + (a.hours ?? 2), 0))
  const slots = byDay.map((d) => new Set(d.map((a) => a.slot)))
  const out: Activity[] = []
  for (const a of pending) {
    const h = a.hours ?? 2
    const fits = (i: number) => load[i] + h <= DAY_HOURS || load[i] === 0
    const lightest = (ok: (i: number) => boolean) =>
      calendar.reduce((best, _, i) => (ok(i) && fits(i) && (best < 0 || load[i] < load[best]) ? i : best), -1)
    let day = lightest((i) => !a.city || calendar[i].city === a.city)
    if (day < 0) day = lightest(() => true)
    if (day < 0) continue
    const slot: Slot = a.cat === 'night' ? 'night' : !slots[day].has('am') && h < 6 ? 'am' : 'pm'
    load[day] += h
    slots[day].add(slot)
    out.push({ ...a, day, slot })
  }
  return out
}
