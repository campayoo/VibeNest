/**
 * Actividades del viaje (la «pizarra»): ideas propuestas para cada ciudad, las que añade el grupo,
 * su reparto por días y los votos. Todo se rellena solo y todo se puede editar.
 */
import type { Suggestion } from '../ai/types'
import { DESTINATIONS, localCity, type Interest } from '../data/destinations'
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
  // Para que el viaje sea bonito (no solo «ver cosas»).
  ['any', 'nature', 'Ver amanecer juntos desde un sitio alto', 'Watch the sunrise together from somewhere high', 0, 1.5],
  ['any', 'food', 'Pícnic en un parque con productos del mercado', 'Picnic in a park with market produce', 15, 2],
  ['any', 'food', 'Clase de cocina local', 'Local cooking class', 45, 3],
  ['any', 'food', 'Cena especial de despedida', 'Special farewell dinner', 40, 2.5],
  ['any', 'other', 'Reto de fotos: la mejor foto del grupo gana', 'Photo challenge: best group photo wins', 0, 2],
  ['any', 'other', 'Plan sorpresa: uno del grupo lo organiza en secreto', 'Surprise plan: one of you organises it in secret', 20, 3],
  ['any', 'other', 'Tarde sin planes: perderse por la ciudad', 'Afternoon with no plans: get lost in town', 0, 3],
  ['any', 'tour', 'Excursión de un día a un pueblo cercano', 'Day trip to a nearby town', 30, 8],
  ['any', 'sight', 'Tejado o terraza con vistas para el atardecer', 'Rooftop with a view for sunset', 15, 2],
  ['any', 'other', 'Mercadillo de segunda mano o vintage', 'Flea or vintage market', 10, 2],
  ['culture', 'sight', 'Ruta de arte urbano y grafitis', 'Street art and graffiti walk', 0, 2],
  ['culture', 'night', 'Concierto o música en directo', 'Concert or live music', 25, 2.5],
  ['culture', 'sight', 'Iglesia, templo o mezquita más bonita', 'The most beautiful church, temple or mosque', 5, 1.5],
  ['city', 'tour', 'Paseo en barco o ferry urbano', 'Boat or city ferry ride', 15, 1.5],
  ['city', 'food', 'Brunch en la cafetería de moda', 'Brunch at the trendy café', 20, 1.5],
  ['city', 'sight', 'Parque grande para descansar', 'Big park to unwind', 0, 2],
  ['food', 'food', 'Ruta de tapas o street food', 'Tapas or street-food crawl', 25, 2.5],
  ['food', 'food', 'Probar el dulce típico en la pastelería más antigua', 'Try the local sweet at the oldest bakery', 8, 1],
  ['food', 'food', 'Cata de vino, cerveza o café local', 'Local wine, beer or coffee tasting', 30, 2],
  ['party', 'night', 'Bar con terraza para empezar la noche', 'Terrace bar to start the night', 15, 2],
  ['party', 'night', 'Karaoke en grupo', 'Group karaoke', 15, 2],
  ['party', 'night', 'Fiesta en barco o en la playa', 'Boat or beach party', 45, 4],
  ['beach', 'beach', 'Cala escondida (ir temprano)', 'Hidden cove (go early)', 0, 4],
  ['beach', 'beach', 'Snorkel o excursión en barco', 'Snorkel or boat trip', 40, 4],
  ['beach', 'beach', 'Chiringuito al atardecer', 'Beach bar at sunset', 15, 2],
  ['nature', 'nature', 'Lago, cascada o río para bañarse', 'Lake, waterfall or river for a swim', 0, 4],
  ['nature', 'nature', 'Ver las estrellas lejos de la ciudad', 'Stargazing away from the city', 10, 2],
  ['adventure', 'nature', 'Parapente, tirolina o escalada', 'Paragliding, zipline or climbing', 70, 3],
  ['adventure', 'nature', 'Alquilar motos o coche para un día', 'Rent scooters or a car for a day', 35, 8],
  ['snow', 'snow', 'Après-ski en el refugio', 'Après-ski at the mountain hut', 20, 2],
  ['snow', 'snow', 'Trineo o motos de nieve', 'Sledging or snowmobiles', 50, 2],
  ['snow', 'other', 'Spa o baños calientes después de la nieve', 'Spa or hot baths after the snow', 30, 2],
]

const round5 = (n: number) => Math.round(n / 5) * 5

/* ——— Idioma de lo que se guardó ———
 * Las ideas y los planes se guardan en el idioma de quien los añadió. Al enseñarlos, los que salen de la
 * lista (ideas de cada destino y plantillas) se traducen al idioma de quien mira; lo escrito a mano se deja tal cual.
 */

/** Traducción de un título conocido, en cualquier sentido (se construye una vez, al primer uso). */
let exact: Map<string, L10n> | null = null
let patterns: Array<[RegExp, L10n]> | null = null
type L10n = { es: string; en: string }

function translations() {
  if (!exact || !patterns) {
    exact = new Map()
    patterns = []
    const add = (es: string, en: string) => {
      const pair = { es, en }
      exact!.set(es, pair)
      exact!.set(en, pair)
    }
    for (const d of DESTINATIONS) for (const i of d.ideas) add(i.es, i.en)
    for (const [, , es, en] of TEMPLATES) {
      if (!es.includes('{c}')) add(es, en)
      else for (const text of [es, en]) patterns.push([new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('\\{c\\}', '(.+)')}$`), { es, en }])
    }
  }
  return { exact, patterns }
}

/** Un título de idea o plan en el idioma `lang` si es uno de los de la lista; si no, igual. */
export function localTitle(title: string, lang: Lang): string {
  const { exact, patterns } = translations()
  const hit = exact.get(title)
  if (hit) return hit[lang]
  for (const [re, pair] of patterns) {
    const m = title.match(re)
    if (m) return pair[lang].replace('{c}', localCity(m[1], lang))
  }
  return title
}

/** Plan con título y ciudad en el idioma de quien mira (misma referencia si no cambia nada). */
export function localizeActivity<T extends ActDraft>(a: T, lang: Lang): T {
  const title = localTitle(a.title, lang)
  const city = a.city && localCity(a.city, lang)
  return title === a.title && city === a.city ? a : { ...a, title, city }
}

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

export interface TripDay {
  date: Date
  /** Ciudad donde se duerme ese día (en rutas). */
  city?: string
}

/** Sábado o domingo (para la noche cuentan viernes y sábado). */
export const isWeekend = (date: Date, night = false) => (night ? [5, 6] : [0, 6]).includes(date.getDay())

/** Días del viaje con su fecha y la ciudad donde se duerme ese día (en rutas). */
export function tripCalendar(trip: Trip): TripDay[] {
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

/** Horas de actividades que caben en un día sin agobiar (los días de ida y vuelta, menos). */
const DAY_HOURS = 8
const TRAVEL_DAY_HOURS = 5

/** Viajes más largos que esto se tratan como estancias: los planes van sobre todo al fin de semana. */
const SHORT_TRIP_DAYS = 10

/** Número pseudoaleatorio estable en [0, 1) para una actividad y un día: reparto variado pero que no baila al recargar. */
function jitter(id: string, day: number) {
  let h = 2166136261 ^ day
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
  return ((h >>> 0) % 1000) / 1000
}

/**
 * Propone día y momento para las actividades sin día (ya ordenadas por preferencia).
 * Cada una va al día con mejor puntuación de su ciudad:
 * - preferencia por el fin de semana (para la noche, viernes y sábado);
 * - días sueltos: penaliza pegarse a días que ya tienen planes, para que no quede todo seguido;
 * - días de ida y vuelta más ligeros, y un toque aleatorio para que no salga siempre igual.
 */
export function autoSchedule(pending: Activity[], byDay: Activity[][], calendar: TripDay[]): Activity[] {
  const load = byDay.map((d) => d.reduce((h, a) => h + (a.hours ?? 2), 0))
  const slots = byDay.map((d) => new Set(d.map((a) => a.slot)))
  const last = calendar.length - 1
  const long = calendar.length > SHORT_TRIP_DAYS
  const cap = (i: number) => (calendar.length > 2 && (i === 0 || i === last) ? TRAVEL_DAY_HOURS : DAY_HOURS)
  const out: Activity[] = []
  for (const a of pending) {
    const h = a.hours ?? 2
    const night = a.cat === 'night'
    const score = (i: number) =>
      load[i] / 2 +
      (isWeekend(calendar[i].date, night) ? 0 : long ? 6 : 2) +
      ((load[i - 1] ?? 0) > 0 ? 1.5 : 0) + ((load[i + 1] ?? 0) > 0 ? 1.5 : 0) +
      jitter(a.id, i) * 1.5
    const best = (ok: (i: number) => boolean) =>
      calendar.reduce((b, _, i) => (ok(i) && (load[i] + h <= cap(i) || load[i] === 0) && (b < 0 || score(i) < score(b)) ? i : b), -1)
    let day = best((i) => !a.city || calendar[i].city === a.city)
    if (day < 0) day = best(() => true)
    if (day < 0) continue
    const slot: Slot = night ? 'night' : slotHint(a.title) ?? (!slots[day].has('am') && h < 6 ? 'am' : 'pm')
    load[day] += h
    slots[day].add(slot)
    out.push({ ...a, day, slot })
  }
  return out
}

/**
 * Cuántos planes proponer. Escapadas cortas: ~2 por día. Viajes de una semana: 2 por día de fin de semana
 * y menos entre semana (quedan días libres). Estancias largas: casi todo en fin de semana.
 */
function planTarget(calendar: TripDay[]) {
  const n = calendar.length
  const perDay = (d: TripDay, i: number) => {
    const travel = n > 2 && (i === 0 || i === n - 1)
    if (n <= 4) return travel ? 1 : 2
    if (isWeekend(d.date)) return n > SHORT_TRIP_DAYS ? 1.5 : 2
    return n > SHORT_TRIP_DAYS ? 0.15 : travel ? 0.5 : 0.8
  }
  return Math.min(Math.max(Math.round(calendar.reduce((s, d, i) => s + perDay(d, i), 0)), 2), 30)
}

/** Momento del día que pide el propio plan (el atardecer, por la tarde; el amanecer, por la mañana). */
const slotHint = (title: string): Slot | undefined =>
  /atardecer|sunset|cena|dinner/i.test(title) ? 'pm' : /amanecer|sunrise|brunch|desayuno|breakfast/i.test(title) ? 'am' : undefined

/**
 * «Organízame el viaje»: elige un plan variado entre las ideas (primero lo imprescindible de cada ciudad,
 * luego un tipo de plan distinto cada vez) y lo reparte en el calendario. El grupo después vota, mueve o quita.
 */
export function organizeTrip(trip: Trip, taken: Activity[], lang: Lang, me: string): Activity[] {
  const calendar = tripCalendar(trip)
  const ideas = tripSuggestions(trip, taken, lang)
  const target = Math.max(planTarget(calendar) - taken.filter((a) => a.day !== undefined).length, 0)
  // Ronda por categorías para que salga variado (un museo, una comida, una noche, naturaleza…).
  const queues = new Map<ActCat, ActDraft[]>()
  for (const d of ideas) queues.set(d.cat, [...(queues.get(d.cat) ?? []), d])
  const picked: ActDraft[] = []
  while (picked.length < target && [...queues.values()].some((q) => q.length)) {
    for (const q of queues.values()) if (q.length && picked.length < target) picked.push(q.shift()!)
  }
  const now = Date.now()
  const drafts = picked.map((d, i): Activity => ({ ...d, id: crypto.randomUUID(), by: me, created: now + i }))
  const byDay = calendar.map((_, i) => taken.filter((a) => a.day === i))
  return autoSchedule(drafts, byDay, calendar)
}
