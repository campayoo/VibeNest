/**
 * Textura del planeta generada en el navegador (sin descargar imágenes):
 * se rasteriza el contorno de los continentes (Natural Earth 1:110m, ~55 kB)
 * y se dibuja como una trama de puntos, más ligera y con más estilo que una foto satélite.
 */
import { CanvasTexture, SRGBColorSpace } from 'three'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { Geometry } from 'geojson'
import land from 'world-atlas/land-110m.json'

export const W = 2048
export const H = 1024
const STEP = 0.75 // separación de la trama, en grados de latitud

let base: HTMLCanvasElement | null = null
let cached: CanvasTexture | null = null

/** Traza (sin rellenar) polígonos GeoJSON en proyección equirectangular sobre un lienzo w×h (W×H por defecto). */
export function tracePolygons(ctx: CanvasRenderingContext2D, geometries: Iterable<Geometry | null>, w = W, h = H) {
  const x = (lon: number) => ((lon + 180) / 360) * w
  const y = (lat: number) => ((90 - lat) / 180) * h
  ctx.beginPath()
  for (const g of geometries) {
    if (!g) continue
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    for (const rings of polys) {
      for (const ring of rings) {
        // Países que cruzan el antimeridiano (Rusia, Fiyi…): se «desenrollan» las longitudes para que el borde
        // no salte de +180 a -180 (eso pintaba una franja de lado a lado) y se dibujan otra vez desplazados 360°.
        const lons: number[] = []
        for (const [lon] of ring) {
          const prev = lons[lons.length - 1]
          lons.push(prev === undefined ? lon : lon + Math.round((prev - lon) / 360) * 360)
        }
        const min = Math.min(...lons), max = Math.max(...lons)
        const shifts = [0, ...(max > 180 ? [-360] : []), ...(min < -180 ? [360] : [])]
        for (const shift of shifts) {
          ring.forEach(([, lat], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, x(lons[i] + shift), y(lat)))
          ctx.closePath()
        }
      }
    }
  }
}

/** Pinta la tierra (máscara blanca). */
function drawLand(ctx: CanvasRenderingContext2D) {
  const topo = land as unknown as Topology<{ land: GeometryCollection }>
  tracePolygons(ctx, feature(topo, topo.objects.land).features.map((f) => f.geometry))
  ctx.fill('evenodd')
}

/** Lienzo base del planeta (océano + trama de puntos), generado una vez y reutilizado por todas las variantes. */
export function planetCanvas(): HTMLCanvasElement {
  if (base) return base

  // 1) Máscara de tierra en un lienzo aparte.
  const mask = document.createElement('canvas')
  mask.width = W
  mask.height = H
  const m = mask.getContext('2d', { willReadFrequently: true })!
  m.fillStyle = '#fff'
  drawLand(m)
  const alpha = m.getImageData(0, 0, W, H).data

  // 2) Océano con degradado suave + tierra tenue + trama de puntos.
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const sea = ctx.createLinearGradient(0, 0, 0, H)
  sea.addColorStop(0, '#0d1240')
  sea.addColorStop(0.5, '#141a56')
  sea.addColorStop(1, '#0d1240')
  ctx.fillStyle = sea
  ctx.fillRect(0, 0, W, H)
  ctx.globalAlpha = 0.16
  ctx.drawImage(mask, 0, 0)
  ctx.globalAlpha = 1

  ctx.fillStyle = '#d6e2f2'
  const px = W / 360
  for (let lat = -90 + STEP / 2; lat < 90; lat += STEP) {
    // En latitudes altas la textura se estira: espaciamos más para que los puntos se vean regulares.
    const lonStep = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.15)
    const yy = ((90 - lat) / 180) * H
    for (let lon = -180; lon < 180; lon += lonStep) {
      const xx = ((lon + 180) / 360) * W
      if (alpha[(Math.floor(yy) * W + Math.floor(xx)) * 4 + 3] < 128) continue
      ctx.beginPath()
      ctx.ellipse(xx, yy, (px * STEP * 0.32) / Math.max(Math.cos((lat * Math.PI) / 180), 0.15), px * STEP * 0.32, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  base = canvas
  return canvas
}

/** Envuelve un lienzo como textura de color. */
export function toTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Textura compartida del planeta (se crea una vez por sesión). */
export function landTexture(): CanvasTexture {
  return (cached ??= toTexture(planetCanvas()))
}
