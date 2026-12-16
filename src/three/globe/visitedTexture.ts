/**
 * Variante del planeta para «Mi mundo»: los países visitados se rellenan con el color de acento
 * y un contorno luminoso sobre la trama de puntos. Usa los países de Natural Earth 1:110m.
 */
import type { CanvasTexture } from 'three'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import countries from 'world-atlas/countries-110m.json'
import { COUNTRIES } from '../../data/countries'
import { isoFromFlag } from '../../data/countryInfo'
import { DESTINATIONS } from '../../data/destinations'
import { H, planetCanvas, toTexture, tracePolygons, W } from './landTexture'

const topo = countries as unknown as Topology<{ countries: GeometryCollection }>
const shapes = new Map(feature(topo, topo.objects.countries).features.map((f) => [String(f.id), f.geometry]))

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

/**
 * Centro aproximado de un país (id numérico ISO) para poner su pin y girar el globo hacia él:
 * la media del contorno de su polígono más grande (así Francia apunta a Francia y no a la Guayana).
 */
export function countryCenter(id: string): { lat: number; lon: number } | undefined {
  const dot = dots.get(id)
  if (dot) return { lon: dot[0], lat: dot[1] }
  const g = shapes.get(id)
  if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) return undefined
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
  const ring = polys.map((p) => p[0]).reduce((a, b) => (b.length > a.length ? b : a))
  let lon = 0, lat = 0, prev = ring[0][0]
  for (const [x, y] of ring) {
    prev = x + Math.round((prev - x) / 360) * 360 // sin saltos en el antimeridiano
    lon += prev
    lat += y
  }
  lon /= ring.length
  return { lat: lat / ring.length, lon: ((lon + 540) % 360) - 180 }
}

let last: { key: string; tex: CanvasTexture } | null = null

/** Textura con los países indicados (ids numéricos ISO, p. ej. "724") resaltados. Se reutiliza si no cambian. */
export function visitedTexture(ids: readonly string[], color: string): CanvasTexture {
  const key = `${color}|${[...ids].sort().join(',')}`
  if (last?.key === key) return last.tex
  last?.tex.dispose()

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(planetCanvas(), 0, 0)
  if (ids.length) {
    tracePolygons(ctx, ids.map((id) => shapes.get(id) ?? null))
    // Relleno translúcido: la trama de puntos se sigue viendo debajo, como si el país se encendiera.
    ctx.globalAlpha = 0.6
    ctx.fillStyle = color
    ctx.fill('evenodd')
    ctx.globalAlpha = 1
    ctx.shadowColor = color
    ctx.shadowBlur = 16
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#fff7d6'
    ctx.stroke()
    for (const id of ids) {
      const dot = dots.get(id)
      if (!dot) continue
      const [lon, lat] = dot
      ctx.beginPath()
      ctx.arc(((lon + 180) / 360) * W, ((90 - lat) / 180) * H, 7, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.stroke()
    }
  }
  last = { key, tex: toTexture(canvas) }
  return last.tex
}
