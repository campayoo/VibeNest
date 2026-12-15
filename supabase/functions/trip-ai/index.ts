/**
 * trip-ai: proxy seguro entre VibeNest (GitHub Pages) y Claude.
 * - La API key vive solo aquí, como secreto ANTHROPIC_API_KEY.
 * - Limita llamadas por cliente (IP anonimizada) y en total al día.
 * - Devuelve JSON validado por esquema (structured outputs).
 */
import Anthropic from 'npm:@anthropic-ai/sdk'
import { createClient } from 'npm:@supabase/supabase-js@2'

const ALLOWED_ORIGINS = ['https://campayoo.github.io', 'http://localhost:5173', 'http://localhost:4173']
const PER_CLIENT_DAILY = 20
const GLOBAL_DAILY = 500
const INTERESTS = ['beach', 'culture', 'party', 'nature', 'food', 'adventure', 'snow', 'city']

const API_KEY = Deno.env.get('ANTHROPIC_API_KEY')
const anthropic = API_KEY ? new Anthropic({ apiKey: API_KEY }) : null
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

const DESTINATIONS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['destinations'],
  properties: {
    destinations: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['city', 'country', 'flag', 'why', 'daily', 'lat', 'lon', 'iata', 'tags', 'ideas'],
        properties: {
          city: { type: 'string' },
          country: { type: 'string' },
          flag: { type: 'string', description: 'Emoji de la bandera del país' },
          why: { type: 'string', description: 'Una frase: por qué encaja con este grupo' },
          daily: { type: 'integer', description: 'Gasto diario por persona en destino en euros, estilo equilibrado' },
          lat: { type: 'number', description: 'Latitud del destino' },
          lon: { type: 'number', description: 'Longitud del destino' },
          iata: { type: 'string', description: 'Código IATA del aeropuerto principal' },
          tags: { type: 'array', items: { type: 'string', enum: INTERESTS } },
          ideas: { type: 'array', items: { type: 'string' }, description: '3 o 4 planes concretos y con nombre propio' },
        },
      },
    },
  },
}

const SYSTEM = `Eres el planificador de viajes de VibeNest, una app para que grupos de jóvenes y estudiantes organicen viajes.
Propón exactamente 6 destinos (ciudad o zona + país) variados entre sí que encajen con el origen, las fechas (clima y temporada),
el número de viajeros, sus intereses, su deseo libre, el estilo (low = Low-Cost, mid = equilibrado, high = High-Cost) y el presupuesto máximo por persona si lo dan.
La cifra daily es siempre para el estilo equilibrado (la app la escala y calcula el vuelo por distancia); sé realista con precios de ${new Date().getFullYear()}.
Los planes deben ser concretos (lugares, barrios, experiencias con nombre), útiles para un grupo y coherentes con el estilo.
Escribe todo el texto en el idioma indicado en "lang" (es = español, en = inglés).`

const PLACE_SYSTEM = `Eres el planificador de viajes de VibeNest. El grupo ha escrito un destino concreto en "city".
Devuelve exactamente 1 destino con ese lugar (corrige mayúsculas y tildes), su país, bandera, coordenadas, aeropuerto principal,
gasto diario por persona en estilo equilibrado (realista, ${new Date().getFullYear()}), etiquetas y 3-4 planes concretos para un grupo joven.
En "why" resume en una frase qué ofrece. Escribe en el idioma de "lang".`

const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
})

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Devuelve true si el cliente aún puede llamar hoy, y registra la llamada. */
async function allow(clientHash: string): Promise<boolean> {
  const since = new Date(Date.now() - 86_400_000).toISOString()
  const [mine, all] = await Promise.all([
    db.from('ai_calls').select('id', { count: 'exact', head: true }).eq('client_hash', clientHash).gte('created_at', since),
    db.from('ai_calls').select('id', { count: 'exact', head: true }).gte('created_at', since),
  ])
  if ((mine.count ?? 0) >= PER_CLIENT_DAILY || (all.count ?? 0) >= GLOBAL_DAILY) return false
  await db.from('ai_calls').insert({ client_hash: clientHash })
  return true
}

const json = (body: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  const headers = cors(req.headers.get('origin'))
  if (req.method === 'OPTIONS') return new Response(null, { headers })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, headers)

  let payload: { task?: string; input?: Record<string, unknown> }
  try {
    payload = await req.json()
  } catch {
    return json({ error: 'bad_json' }, 400, headers)
  }
  if (!['destinations', 'place'].includes(String(payload.task)) || !payload.input) {
    return json({ error: 'unknown_task' }, 400, headers)
  }
  if (!anthropic) return json({ error: 'missing_api_key' }, 503, headers)

  const ip = (req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()
  if (!(await allow(await sha256(ip)))) return json({ error: 'rate_limited' }, 429, headers)

  // Solo pasamos los campos esperados, recortados, para evitar abusos del prompt.
  const i = payload.input
  const input = {
    lang: i.lang === 'en' ? 'en' : 'es',
    mode: ['low', 'mid', 'high'].includes(String(i.mode)) ? i.mode : 'mid',
    origin: String(i.origin ?? '').slice(0, 60),
    start: String(i.start ?? '').slice(0, 10),
    end: String(i.end ?? '').slice(0, 10),
    travelers: Math.min(20, Math.max(1, Number(i.travelers) || 1)),
    interests: (Array.isArray(i.interests) ? i.interests : []).filter((x) => INTERESTS.includes(String(x))),
    budget: Number(i.budget) || null,
    wish: String(i.wish ?? '').slice(0, 240),
    city: String(i.city ?? '').slice(0, 80),
  }
  const isPlace = payload.task === 'place'

  try {
    const response = await anthropic.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: DESTINATIONS_SCHEMA } },
      system: isPlace ? PLACE_SYSTEM : SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify(isPlace ? { lang: input.lang, city: input.city } : input) }],
    })
    if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') {
      return json({ error: response.stop_reason }, 502, headers)
    }
    const text = response.content.find((b) => b.type === 'text')
    if (!text || text.type !== 'text') return json({ error: 'empty' }, 502, headers)
    return json(JSON.parse(text.text), 200, headers)
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json({ error: 'upstream_rate_limited' }, 429, headers)
    if (err instanceof Anthropic.AuthenticationError) return json({ error: 'missing_api_key' }, 503, headers)
    if (err instanceof Anthropic.APIError) return json({ error: 'upstream', status: err.status }, 502, headers)
    return json({ error: 'internal' }, 500, headers)
  }
})
