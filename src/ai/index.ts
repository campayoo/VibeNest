/**
 * Punto de entrada de la IA de viaje.
 * Usa la función de Supabase (Claude) si está configurada y, si falla o no hay red,
 * recurre al motor local para que la app nunca se quede sin ideas.
 */
import { airportByIata } from '../data/airports'
import { INTERESTS } from '../data/destinations'
import type { Lang } from '../lib/i18n'
import { localIdeas } from './local'
import type { IdeasRequest, IdeasResult, Suggestion } from './types'

const AI_URL = import.meta.env.VITE_AI_URL as string | undefined

/** Valida y limpia lo que devuelve la IA antes de usarlo en la interfaz. */
function sanitize(raw: unknown): Suggestion[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((d): d is Record<string, unknown> => !!d && typeof d === 'object')
    .map((d, i) => ({
      id: `ai-${i}-${String(d.city ?? '').toLowerCase().replace(/\W+/g, '-')}`,
      city: String(d.city ?? '').slice(0, 60),
      country: String(d.country ?? '').slice(0, 60),
      flag: String(d.flag ?? '🌍').slice(0, 8),
      why: String(d.why ?? '').slice(0, 200),
      daily: Math.max(10, Math.min(1000, Number(d.daily) || 80)),
      lat: Number.isFinite(Number(d.lat)) ? Number(d.lat) : undefined,
      lon: Number.isFinite(Number(d.lon)) ? Number(d.lon) : undefined,
      iata: typeof d.iata === 'string' ? d.iata.slice(0, 3).toUpperCase() : undefined,
      tags: (Array.isArray(d.tags) ? d.tags : []).filter((t): t is (typeof INTERESTS)[number] => INTERESTS.includes(t)),
      ideas: (Array.isArray(d.ideas) ? d.ideas : []).map(String).slice(0, 5),
    }))
    .filter((d) => d.city)
}

/** Llama a la función de IA; devuelve [] si no está configurada, no hay red o falla. */
async function callAI(task: 'destinations' | 'place', input: object): Promise<Suggestion[]> {
  if (!AI_URL) return []
  try {
    const res = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, input }),
      signal: AbortSignal.timeout(45_000),
    })
    return res.ok ? sanitize((await res.json()).destinations) : []
  } catch {
    return [] // sin red, límite diario o error de la IA
  }
}

/** Ideas de destinos: IA si responde; si no, el motor local. */
export async function suggestDestinations(req: IdeasRequest): Promise<IdeasResult> {
  const ai = await callAI('destinations', { ...req, origin: airportByIata(req.airport).city })
  return ai.length ? { source: 'ai', suggestions: ai } : { source: 'local', suggestions: localIdeas(req) }
}

/** Completa un destino escrito a mano (país, coordenadas, coste, planes). Sin IA: valores medios. */
export async function describePlace(city: string, lang: Lang): Promise<Suggestion> {
  const [ai] = await callAI('place', { city, lang })
  return ai ?? { id: `custom-${city.toLowerCase().replace(/\W+/g, '-')}`, city, country: '', flag: '📍', why: '', daily: 80, tags: [], ideas: [] }
}

export type { IdeasRequest, IdeasResult, Suggestion } from './types'
