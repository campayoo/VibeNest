/**
 * Motor de ideas local: puntúa la base curada de destinos según intereses,
 * temporada, presupuesto y estilo. Funciona sin red y sirve de respaldo de la IA.
 */
import { cityName, DESTINATIONS, INTERESTS, type Destination, type Interest } from '../data/destinations'
import type { Lang } from '../lib/i18n'
import { estimate } from '../lib/budget'
import { tripDays } from '../lib/rooms'
import type { IdeasRequest, Suggestion } from './types'

/** Palabras del deseo libre que activan cada interés (ES/EN). */
const KEYWORDS: Record<Interest, RegExp> = {
  beach: /playa|mar\b|beach|sea|sol\b|sun|isla|island/i,
  culture: /cultur|museo|museum|histor|arte|art\b/i,
  party: /fiesta|party|noche|night|club/i,
  nature: /naturaleza|nature|monta|mountain|senderismo|hik/i,
  food: /comida|food|gastro|tapas|comer|eat/i,
  adventure: /aventura|adventure|surf|desierto|desert|extrem/i,
  snow: /nieve|snow|esqu|ski/i,
  city: /ciudad|city|urban|compras|shopping/i,
}
const AVOID_COLD = /(sin|nada de|no|without|avoid)\s+(\S+\s+)?(fr[ií]o|cold)/i

const WHY = {
  es: { tags: 'Encaja con', season: 'buena época', budget: 'dentro de presupuesto' },
  en: { tags: 'Matches', season: 'great season', budget: 'within budget' },
}

/** Convierte un destino de la base a Suggestion en el idioma pedido. */
export function toSuggestion(d: Destination, lang: Lang, why = ''): Suggestion {
  return {
    id: d.id, city: cityName(d, lang), country: d.country[lang], flag: d.flag, region: d.region, why,
    daily: d.daily, lat: d.lat, lon: d.lon, iata: d.iata, tags: d.tags, ideas: d.ideas.map((i) => i[lang]),
  }
}

export function localIdeas(req: IdeasRequest, limit = 6): Suggestion[] {
  const wanted = new Set<Interest>(req.interests)
  if (req.wish) INTERESTS.forEach((i) => KEYWORDS[i].test(req.wish!) && wanted.add(i))
  const avoidCold = !!req.wish && AVOID_COLD.test(req.wish)
  const month = new Date(req.start).getMonth() + 1
  const days = tripDays(req)
  const w = WHY[req.lang]

  return DESTINATIONS.map((d) => {
    const matches = d.tags.filter((t) => wanted.has(t))
    const inSeason = d.months.includes(month)
    const cost = estimate(d, { mode: req.mode, days, people: 1, airport: req.airport }).perPerson
    const fits = req.budget ? cost <= req.budget : true
    let score = matches.length * 3 + (inSeason ? 2 : 0) + (fits ? 2 : -4)
    if (avoidCold && d.tags.includes('snow')) score -= 5
    // En «Ahorro» se premian destinos baratos; en «Capricho», los más exclusivos.
    score += req.mode === 'low' ? -cost / 200 : req.mode === 'high' ? cost / 800 : 0
    const why = [
      matches.length ? `${w.tags} ${matches.length}/${Math.max(wanted.size, 1)}` : '',
      inSeason ? w.season : '',
      req.budget && fits ? w.budget : '',
    ].filter(Boolean).join(' · ')
    return { s: toSuggestion(d, req.lang, why), score }
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ s }) => s)
}
