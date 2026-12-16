/**
 * Ciudades por país para «Mi mundo»: primero los destinos de VibeNest de ese país (con su nombre en el idioma
 * de la app) y después las más pobladas según GeoNames (public/data/cities.json, generado por
 * scripts/gen-cities.mjs). El archivo (~75 kB comprimido) se pide la primera vez que se abre el selector.
 */
import { useEffect, useState } from 'react'
import { isoFromFlag } from '../data/countryInfo'
import { cityName, DESTINATIONS } from '../data/destinations'
import type { Lang } from './i18n'
import type { VisitCity } from './world'

type CityTable = Record<string, Array<[name: string, lat: number, lon: number]>>

let table: Promise<CityTable> | null = null
const loadTable = () =>
  (table ??= fetch(import.meta.env.BASE_URL + 'data/cities.json')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => {
      table = null // sin conexión: se reintenta la próxima vez
      return {}
    }))

/** Quita tildes y mayúsculas para comparar («cordoba» = «Córdoba»). */
export const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Ciudad sugerida + sus nombres normalizados en ambos idiomas («sevilla», «seville») para no repetirla. */
export type CityOption = VisitCity & { keys: string[] }

/** Ciudades sugeridas de un país (ISO alfa-2), sin repetir nombres. */
export function useCities(country: string | null, lang: Lang): CityOption[] {
  const [rows, setRows] = useState<CityTable>({})
  useEffect(() => {
    if (country) void loadTable().then(setRows)
  }, [country])
  if (!country) return []
  const ours = DESTINATIONS.filter((d) => isoFromFlag(d.flag) === country)
    .map((d) => ({ name: cityName(d, lang), lat: d.lat, lon: d.lon, keys: [fold(d.city), fold(d.cityEn)] }))
  // Los destinos propios salen en GeoNames con su nombre local o en inglés («Lisboa»/«Lisbon»): no repetirlos.
  const seen = new Set(ours.flatMap((d) => d.keys))
  const rest = (rows[country] ?? []).filter(([n]) => !seen.has(fold(n))).map(([name, lat, lon]) => ({ name, lat, lon, keys: [fold(name)] }))
  return [...ours, ...rest]
}
