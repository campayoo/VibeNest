/**
 * Textura del planeta generada en el navegador (sin descargar imágenes):
 * se rasteriza el contorno de los continentes (Natural Earth 1:110m, ~55 kB)
 * y se dibuja como una trama de puntos, más ligera y con más estilo que una foto satélite.
 */
import { CanvasTexture, SRGBColorSpace } from 'three'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'

const W = 2048
const H = 1024
const STEP = 0.75 // separación de la trama, en grados de latitud

let cached: CanvasTexture | null = null

/** Pinta los polígonos de tierra en proyección equirectangular. */
function drawLand(ctx: CanvasRenderingContext2D) {
  const topo = land as unknown as Topology<{ land: GeometryCollection }>
  const geo = feature(topo, topo.objects.land)
  const x = (lon: number) => ((lon + 180) / 360) * W
  const y = (lat: number) => ((90 - lat) / 180) * H
  ctx.beginPath()
  for (const f of geo.features) {
    const g = f.geometry
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    for (const rings of polys) {
      for (const ring of rings) {
        ring.forEach(([lon, lat], i) => (i ? ctx.lineTo(x(lon), y(lat)) : ctx.moveTo(x(lon), y(lat))))
        ctx.closePath()
      }
    }
  }
  ctx.fill('evenodd')
}

/** Textura compartida (se crea una vez por sesión). */
export function landTexture(): CanvasTexture {
  if (cached) return cached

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

  ctx.fillStyle = '#c4b5fd'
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

  cached = new CanvasTexture(canvas)
  cached.colorSpace = SRGBColorSpace
  cached.anisotropy = 4
  return cached
}
