/**
 * «Mi mundo»: países visitados de la persona.
 * Se guardan siempre en el dispositivo; con cuenta, además en Supabase (tabla `visits`), y se fusionan
 * con las de tus otros dispositivos al entrar y al volver a la app (las de invitado no se pierden).
 */
import { useSyncExternalStore } from 'react'
import { COUNTRIES, type CountryRow } from '../data/countries'
import { currentUserId } from '../sync/auth'
import { getBook, patchBook } from '../sync/syncBook'
import { supabase } from '../sync/supabase'
import type { Lang } from './i18n'

/** Ciudad visitada. Las elegidas de la lista llevan coordenadas (salen en el globo); las escritas a mano, solo nombre. */
export interface VisitCity {
  name: string
  lat?: number
  lon?: number
}

export interface Visit {
  id: string
  /** ISO alfa-2 (ES, FR…). */
  country: string
  start?: string
  end?: string
  note?: string
  /** Ciudades donde estuviste en esa visita. */
  cities?: VisitCity[]
}

const KEY = 'vn.visits'
/** Estados soberanos reconocidos por la ONU (para el «% del mundo»). */
export const WORLD_COUNTRIES = 195

const byCode = new Map(COUNTRIES.map((c) => [c[0], c]))
export const countryRow = (code: string): CountryRow | undefined => byCode.get(code)
export const countryName = (code: string, lang: Lang) => {
  const r = byCode.get(code)
  return r ? (lang === 'es' ? r[2] : r[3]) : code
}

function readLocal(): Visit[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

let visits: Visit[] = readLocal()
const listeners = new Set<() => void>()

function set(next: Visit[]) {
  visits = next
  localStorage.setItem(KEY, JSON.stringify(next))
  listeners.forEach((l) => l())
}

type Row = { id: string; country: string; start_date: string | null; end_date: string | null; note: string | null; cities: VisitCity[] | null }
const toRow = (v: Visit) => ({ id: v.id, country: v.country, start_date: v.start || null, end_date: v.end || null, note: v.note || null, cities: v.cities?.length ? v.cities : null })
const fromRow = (r: Row): Visit => ({ id: r.id, country: r.country, start: r.start_date ?? undefined, end: r.end_date ?? undefined, note: r.note ?? undefined, cities: r.cities ?? undefined })

/**
 * Fusiona las visitas de la cuenta con las de este dispositivo (por id): sube las añadidas aquí,
 * baja las de otros dispositivos y quita las que se borraron en otro sitio (ver syncBook).
 */
export async function syncVisits() {
  const uid = currentUserId()
  if (!supabase || !uid) return
  const { data, error } = await supabase.from('visits').select('id,country,start_date,end_date,note,cities').order('start_date')
  if (error) return
  const remote = (data as Row[]).map(fromRow)
  const ids = new Set(remote.map((v) => v.id))
  const known = new Set(getBook(uid).visits)
  const pending = visits.filter((v) => !ids.has(v.id) && !known.has(v.id))
  const up = pending.length ? await supabase.from('visits').upsert(pending.map(toRow)) : { error: null }
  const next = [...remote, ...pending]
  if (JSON.stringify(next) !== JSON.stringify(visits)) set(next)
  patchBook(uid, { visits: (up.error ? remote : next).map((v) => v.id) })
}

/** Cambio en la cuenta, si hay sesión; al confirmarse, la libreta apunta si la visita está o no en la nube. */
const remote = (op: (s: NonNullable<typeof supabase>) => PromiseLike<{ error: unknown }>, id: string, present: boolean) => {
  const uid = currentUserId()
  if (!supabase || !uid) return
  void Promise.resolve(op(supabase)).then(({ error }) => {
    if (error) return
    const rest = getBook(uid).visits.filter((x) => x !== id)
    patchBook(uid, { visits: present ? [...rest, id] : rest })
  })
}

export function addVisit(v: Omit<Visit, 'id'>) {
  const visit = { ...v, id: crypto.randomUUID() }
  set([...visits, visit])
  remote((s) => s.from('visits').insert(toRow(visit)), visit.id, true)
}

export function updateVisit(v: Visit) {
  set(visits.map((x) => (x.id === v.id ? v : x)))
  remote((s) => s.from('visits').upsert(toRow(v)), v.id, true)
}

export function removeVisit(id: string) {
  set(visits.filter((v) => v.id !== id))
  remote((s) => s.from('visits').delete().eq('id', id), id, false)
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export const useVisits = () => useSyncExternalStore(subscribe, () => visits)

const DAY = 86_400_000
const days = (v: Visit) => (v.start && v.end ? Math.round((Date.parse(v.end) - Date.parse(v.start)) / DAY) + 1 : 0)

/** Cifras del pasaporte: países distintos, % del mundo, viajes y días fuera de casa */
export function worldStats(list: Visit[]) {
  const countries = new Set(list.map((v) => v.country))
  return {
    countries: countries.size,
    percent: Math.round((countries.size / WORLD_COUNTRIES) * 1000) / 10,
    trips: list.length,
    days: list.reduce((a, v) => a + days(v), 0),
  }
}

/** Visitas agrupadas por país, ordenadas por la más reciente. */
export function groupByCountry(list: Visit[]): { code: string; visits: Visit[] }[] {
  const map = new Map<string, Visit[]>()
  for (const v of list) map.set(v.country, [...(map.get(v.country) ?? []), v])
  const last = (vs: Visit[]) => vs.reduce((a, v) => (v.start && v.start > a ? v.start : a), '')
  return [...map].map(([code, vs]) => ({ code, visits: vs })).sort((a, b) => last(b.visits).localeCompare(last(a.visits)))
}

export const visitDays = days

/** Ciudades distintas de una lista de visitas (por nombre), conservando las coordenadas si alguna las tiene. */
export function citiesOf(list: Visit[]): VisitCity[] {
  const map = new Map<string, VisitCity>()
  for (const c of list.flatMap((v) => v.cities ?? [])) {
    const key = c.name.toLowerCase()
    if (!map.has(key) || (c.lat !== undefined && map.get(key)!.lat === undefined)) map.set(key, c)
  }
  return [...map.values()]
}
