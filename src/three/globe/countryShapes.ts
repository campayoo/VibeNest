/**
 * Contornos de países (Natural Earth 1:110m, ids numéricos ISO) para el globo de «Mi mundo»,
 * con las correcciones que el mapa original necesita para que marcar un país pinte solo ese país.
 */
import type { Geometry, MultiPolygon, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import countries from 'world-atlas/countries-110m.json'
import { COUNTRIES } from '../../data/countries'
import { isoFromFlag } from '../../data/countryInfo'
import { DESTINATIONS } from '../../data/destinations'

type Ring = number[][]
export type Poly = Ring[]

const topo = countries as unknown as Topology<{ countries: GeometryCollection }>
const shapes = new Map(feature(topo, topo.objects.countries).features.map((f) => [String(f.id), f.geometry as Geometry]))

/**
 * Territorios de ultramar que Natural Earth mete dentro de su metrópoli: id del país → [criterio, id propio].
 * Sin esto, marcar Francia encendía también la Guayana Francesa (en Sudamérica). Ahora la Guayana es su propio
 * «país» (254) y solo se pinta si la marcas a ella.
 */
const OVERSEAS: Record<string, Array<[test: (lon: number, lat: number) => boolean, own: string]>> = {
  '250': [[(lon) => lon < -30, '254']], // Francia → Guayana Francesa
}
for (const [id, rules] of Object.entries(OVERSEAS)) {
  const g = shapes.get(id)
  if (g?.type !== 'MultiPolygon') continue
  const keep: Poly[] = []
  for (const poly of g.coordinates) {
    const [lon, lat] = centroid(poly[0])
    const rule = rules.find(([test]) => test(lon, lat))
    if (!rule) { keep.push(poly); continue }
    const own = shapes.get(rule[1])
    shapes.set(rule[1], { type: 'MultiPolygon', coordinates: [...(own?.type === 'MultiPolygon' ? own.coordinates : []), poly] })
  }
  shapes.set(id, { type: 'MultiPolygon', coordinates: keep })
}

/** Media de los vértices de un anillo, sin saltos en el antimeridiano. */
function centroid(ring: Ring): [lon: number, lat: number] {
  let lon = 0, lat = 0, prev = ring[0][0]
  for (const [x, y] of ring) {
    prev = x + Math.round((prev - x) / 360) * 360
    lon += prev
    lat += y
  }
  lon /= ring.length
  return [((lon + 540) % 360) - 180, lat / ring.length]
}

/** Polígonos (anillo exterior + agujeros) de un país, o lista vacía si no sale en el mapa 1:110m. */
export function polygonsOf(id: string): Poly[] {
  const g = shapes.get(id)
  return g?.type === 'Polygon' ? [(g as Polygon).coordinates] : g?.type === 'MultiPolygon' ? (g as MultiPolygon).coordinates : []
}

/** Todos los contornos (para dibujar las fronteras finas de todo el mundo). */
export const allShapes = () => shapes.values()

/**
 * Países demasiado pequeños para el mapa 1:110m (Malta, Andorra, Singapur…): se marcan con un punto
 * en las coordenadas de su primer destino de la lista.
 */
const numericOf = new Map(COUNTRIES.map((c) => [c[0], c[1]]))
const dots = new Map<string, [lon: number, lat: number]>()
for (const d of DESTINATIONS) {
  const num = numericOf.get(isoFromFlag(d.flag) ?? '')
  if (num && !shapes.has(num) && !dots.has(num)) dots.set(num, [d.lon, d.lat])
}
export const dotOf = (id: string) => dots.get(id)

/**
 * Centro aproximado de un país (id numérico ISO) para girar el globo hacia él:
 * la media del contorno de su polígono más grande (así EE. UU. apunta al continente y no a Alaska).
 */
export function countryCenter(id: string): { lat: number; lon: number } | undefined {
  const dot = dots.get(id)
  if (dot) return { lon: dot[0], lat: dot[1] }
  const polys = polygonsOf(id)
  if (!polys.length) return undefined
  const [lon, lat] = centroid(polys.map((p) => p[0]).reduce((a, b) => (b.length > a.length ? b : a)))
  return { lat, lon }
}
