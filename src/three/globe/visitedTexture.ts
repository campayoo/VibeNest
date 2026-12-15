/**
 * Variante del planeta para «Mi mundo»: los países visitados se rellenan con el color de acento
 * y un contorno luminoso sobre la trama de puntos. Usa los países de Natural Earth 1:110m.
 */
import type { CanvasTexture } from 'three'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import countries from 'world-atlas/countries-110m.json'
import { H, planetCanvas, toTexture, tracePolygons, W } from './landTexture'

const topo = countries as unknown as Topology<{ countries: GeometryCollection }>
const shapes = new Map(feature(topo, topo.objects.countries).features.map((f) => [String(f.id), f.geometry]))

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
    ctx.globalAlpha = 0.8
    ctx.fillStyle = color
    ctx.fill('evenodd')
    ctx.globalAlpha = 1
    ctx.shadowColor = color
    ctx.shadowBlur = 16
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#fff7d6'
    ctx.stroke()
  }
  last = { key, tex: toTexture(canvas) }
  return last.tex
}
