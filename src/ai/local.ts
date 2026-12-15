/**
 * Motor de ideas local: puntúa la base curada de destinos según intereses,
 * temporada, presupuesto y modo. Funciona sin red y sirve de respaldo de la IA.
 */
import { DESTINATIONS, INTERESTS, type Interest } from '../data/destinations'
import { estimate } from '../lib/budget'
import type { IdeasRequest, Suggestion } from './types'

/** Palabras del deseo libre que activan cada interés (ES/EN). */
const KEYWORDS: Record<Interest, RegExp> = {
  beach: /playa|mar|beach|sea|sol|sun|isla|island/i,
  culture: /cultur|museo|museum|histor|arte|art/i,
  party: /fiesta|party|noche|night|club/i,
  nature: /naturaleza|nature|monta|mountain|senderismo|hik/i,
  food: /comida|food|gastro|tapas|comer|eat/i,
  adventure: /aventura|adventure|surf|desierto|desert|extrem/i,
  snow: /nieve|snow|esqu|ski/i,
  city: /ciudad|city|urban|compras|shopping/i,
}

const COLD = /fr[ií]o|cold/i

const WHY = {
  es: { tags: 'Encaja con', season: 'buena época', budget: 'dentro de presupuesto' },
  en: { tags: 'Matches', season: 'great season', budget: 'within budget' },
}

export function localIdeas(req: IdeasRequest, limit = 6): Suggestion[] {
  const wanted = new Set<Interest>(req.interests)
  if (req.wish) INTERESTS.forEach((i) => KEYWORDS[i].test(req.wish!) && wanted.add(i))
  const avoidCold = req.wish ? /(sin|nada de|no|without|avoid)\s+\S*\s*(fr[ií]o|cold)/i.test(req.wish) || false : false
  const month = new Date(req.start).getMonth() + 1
  const days = Math.max(1, Math.round((Date.parse(req.end) - Date.parse(req.start)) / 86_400_000) + 1)
  const w = WHY[req.lang]

  return DESTINATIONS.map((d) => {
    const matches = d.tags.filter((t) => wanted.has(t))
    const inSeason = d.months.includes(month)
    const cost = estimate(d, req.mode, days, 1).perPerson
    const fits = req.budget ? cost <= req.budget : true
    let score = matches.length * 3 + (inSeason ? 2 : 0) + (fits ? 2 : -4)
    if (avoidCold && (d.tags.includes('snow') || COLD.test(d.id))) score -= 5
    // En Low-Cost se premian destinos baratos; en High-Cost, los más exclusivos.
    score += req.mode === 'low' ? -cost / 200 : req.mode === 'high' ? cost / 800 : 0
    const reasons = [
      matches.length ? `${w.tags} ${matches.length}/${Math.max(wanted.size, 1)}` : '',
      inSeason ? w.season : '',
      req.budget && fits ? w.budget : '',
    ].filter(Boolean)
    const s: Suggestion = {
      id: d.id, city: d.city, country: d.country[req.lang], flag: d.flag, why: reasons.join(' · '),
      daily: d.daily, travel: d.travel, tags: d.tags, ideas: d.ideas.map((i) => i[req.lang]),
    }
    return { s, score }
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ s }) => s)
}
