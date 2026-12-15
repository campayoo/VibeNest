/**
 * Punto de entrada de la IA de viaje.
 * Usa la función de Supabase (Claude) si está configurada y, si falla o no hay red,
 * recurre al motor local para que la app nunca se quede sin ideas.
 */
import { INTERESTS } from '../data/destinations'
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
      travel: Math.max(0, Math.min(3000, Number(d.travel) || 150)),
      tags: (Array.isArray(d.tags) ? d.tags : []).filter((t): t is (typeof INTERESTS)[number] => INTERESTS.includes(t)),
      ideas: (Array.isArray(d.ideas) ? d.ideas : []).map(String).slice(0, 5),
    }))
    .filter((d) => d.city)
}

export async function suggestDestinations(req: IdeasRequest): Promise<IdeasResult> {
  if (AI_URL) {
    try {
      const res = await fetch(AI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'destinations', input: req }),
        signal: AbortSignal.timeout(45_000),
      })
      if (res.ok) {
        const suggestions = sanitize((await res.json()).destinations)
        if (suggestions.length) return { source: 'ai', suggestions }
      }
    } catch {
      // Sin red, límite diario alcanzado o error de la IA: seguimos con el motor local.
    }
  }
  return { source: 'local', suggestions: localIdeas(req) }
}

export type { IdeasRequest, IdeasResult, Suggestion } from './types'
