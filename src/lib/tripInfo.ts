/**
 * Información práctica del destino con servicios gratuitos y sin clave:
 * tiempo (Open-Meteo: previsión si el viaje es en ≤15 días; si no, lo que hizo esas fechas el año pasado)
 * y cambio de moneda (open.er-api.com). Las respuestas se guardan un rato para no repetir peticiones.
 */
import { useEffect, useState } from 'react'

const DAY = 86_400_000
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

/** Cache en localStorage con caducidad. */
async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  try {
    const hit = JSON.parse(localStorage.getItem(key) ?? 'null') as { at: number; v: T } | null
    if (hit && Date.now() - hit.at < ttlMs) return hit.v
  } catch { /* caché corrupta: se vuelve a pedir */ }
  const v = await load()
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), v })) } catch { /* sin espacio: da igual */ }
  return v
}

export interface WeatherSummary {
  /** 'forecast' = previsión real; 'typical' = mismas fechas del año pasado. */
  kind: 'forecast' | 'typical'
  max: number
  min: number
  /** Días con lluvia apreciable. */
  rainyDays: number
  days: number
}

/** Fechas a consultar: previsión si entra en los próximos 15 días; si no, las mismas fechas en un año ya pasado. */
function weatherQuery(start: string, end: string) {
  const s = Date.parse(start)
  const e = Math.max(Date.parse(end), s)
  const today = Date.now()
  if (e >= today - DAY && s <= today + 15 * DAY) {
    return { kind: 'forecast' as const, host: 'api', from: iso(Math.max(s, today)), to: iso(Math.min(e, today + 15 * DAY)) }
  }
  let years = 1
  while (e - years * 365 * DAY > today - 7 * DAY) years++
  return { kind: 'typical' as const, host: 'archive-api', from: iso(s - years * 365 * DAY), to: iso(e - years * 365 * DAY) }
}

async function fetchWeather(lat: number, lon: number, start: string, end: string): Promise<WeatherSummary> {
  const q = weatherQuery(start, end)
  const path = q.host === 'api' ? 'v1/forecast' : 'v1/archive'
  const url = `https://${q.host}.open-meteo.com/${path}?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&start_date=${q.from}&end_date=${q.to}`
  const r = await fetch(url)
  if (!r.ok) throw new Error(`weather ${r.status}`)
  const d = (await r.json()).daily as { temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[] }
  const avg = (xs: number[]) => Math.round(xs.reduce((a, x) => a + x, 0) / Math.max(xs.length, 1))
  const ok = (xs: Array<number | null>) => xs.filter((x): x is number => x !== null)
  return {
    kind: q.kind,
    max: avg(ok(d.temperature_2m_max)),
    min: avg(ok(d.temperature_2m_min)),
    rainyDays: ok(d.precipitation_sum).filter((p) => p >= 1).length,
    days: d.temperature_2m_max.length,
  }
}

/** Tipo de cambio de 1 € a la moneda indicada. */
async function fetchRate(currency: string): Promise<number> {
  const rates = await cached('vn.rates', 12 * 3600_000, async () => {
    const r = await fetch('https://open.er-api.com/v6/latest/EUR')
    if (!r.ok) throw new Error(`rates ${r.status}`)
    return (await r.json()).rates as Record<string, number>
  })
  const rate = rates[currency]
  if (!rate) throw new Error(`no rate ${currency}`)
  return rate
}

/** Hook genérico de carga asíncrona: null mientras carga, 'error' si falla (sin conexión, límite del servicio…). */
function useAsync<T>(key: string | null, load: () => Promise<T>): T | 'error' | null {
  const [state, setState] = useState<{ key: string; v: T | 'error' } | null>(null)
  useEffect(() => {
    if (!key) return
    let alive = true
    load().then((v) => alive && setState({ key, v }), () => alive && setState({ key, v: 'error' }))
    return () => { alive = false }
    // `load` depende solo de lo que ya va en `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return state && state.key === key ? state.v : null
}

export function useWeather(lat: number | undefined, lon: number | undefined, start: string, end: string) {
  const key = lat !== undefined && lon !== undefined ? `vn.wx.${lat.toFixed(2)},${lon.toFixed(2)},${start},${end}` : null
  return useAsync(key, () => cached(key!, 3 * 3600_000, () => fetchWeather(lat!, lon!, start, end)))
}

export function useRate(currency: string | undefined) {
  return useAsync(currency && currency !== 'EUR' ? currency : null, () => fetchRate(currency!))
}

/** Días que faltan para salir (negativo = ya ha empezado). */
export const daysUntil = (start: string) => Math.ceil((Date.parse(start + 'T00:00:00') - Date.now()) / DAY)

/** Momento del viaje respecto a hoy: antes (faltan `left` días), durante (día `day` de `total`) o terminado. */
export type TripPhase = { phase: 'before'; left: number } | { phase: 'during'; day: number; total: number } | { phase: 'after' }

export function tripPhase(start: string, end: string): TripPhase {
  const left = daysUntil(start)
  if (left > 0) return { phase: 'before', left }
  const total = Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / DAY) + 1)
  return 1 - left <= total ? { phase: 'during', day: 1 - left, total } : { phase: 'after' }
}
