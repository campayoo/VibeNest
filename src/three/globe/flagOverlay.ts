/**
 * Capa transparente que va encima de la Tierra en «Mi mundo»: fronteras finas de todos los países y,
 * en los que has visitado, su bandera algo translúcida recortada con la forma del país y un borde blanco fino.
 * Las banderas (SVG de flag-icons) se descargan solo para los países marcados.
 */
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Polygon } from 'geojson'
import { allShapes, dotOf, polygonsOf, type Poly } from './countryShapes'
import { tracePolygons } from './landTexture'

/** URL de cada bandera 4:3: se emiten como archivos sueltos (no-inline) y en el JS solo va la lista de rutas. */
const FLAG_URLS = import.meta.glob('/node_modules/flag-icons/flags/4x3/*.svg', { query: '?no-inline', import: 'default', eager: true }) as Record<string, string>
const DEG = Math.PI / 180

/** Resolución de la capa: más fina en pantallas grandes; en móvil basta la mitad (y gasta 4 veces menos memoria). */
const size = () => {
  const w = typeof window !== 'undefined' && Math.min(window.screen.width, window.screen.height) >= 700 ? 4096 : 2048
  return { w, h: w / 2 }
}

const flagCache = new Map<string, Promise<HTMLImageElement | null>>()

/**
 * Carga la bandera de un país (ISO alfa-2). Se le pone tamaño explícito al SVG porque Firefox no
 * dibuja en canvas un SVG que solo tiene viewBox.
 */
function loadFlag(code: string): Promise<HTMLImageElement | null> {
  const key = `/node_modules/flag-icons/flags/4x3/${code.toLowerCase()}.svg`
  let p = flagCache.get(key)
  if (!p) {
    p = (async () => {
      const url = FLAG_URLS[key]
      if (!url) return null
      const svg = (await (await fetch(url)).text()).replace('<svg ', '<svg width="640" height="480" ')
      const img = new Image()
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      await img.decode()
      return img
    })().catch(() => null)
    flagCache.set(key, p)
  }
  return p
}

/** Caja (en grados, longitudes «desenrolladas» sin salto en ±180) del anillo exterior de un polígono. */
function bbox(poly: Poly) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, prev = poly[0][0][0]
  for (const [x0, y] of poly[0]) {
    const x = (prev = x0 + Math.round((prev - x0) / 360) * 360)
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  }
  return { minX, maxX, minY, maxY }
}
type Box = ReturnType<typeof bbox>

/**
 * Agrupa los polígonos de un país: los que caen cerca del principal comparten una sola bandera (las islas
 * de Canadá muestran su trozo de la hoja de arce); los lejanos (Alaska, Hawái…) llevan la suya.
 */
function flagGroups(polys: Poly[]): Array<{ box: Box; polys: Poly[] }> {
  const boxes = polys.map(bbox)
  const main = boxes.reduce((a, b, i) => ((b.maxX - b.minX) * (b.maxY - b.minY) > (boxes[a].maxX - boxes[a].minX) * (boxes[a].maxY - boxes[a].minY) ? i : a), 0)
  const m = boxes[main], padX = (m.maxX - m.minX) * 0.5 + 2, padY = (m.maxY - m.minY) * 0.5 + 2
  const near = { box: { ...m }, polys: [] as Poly[] }
  const far: Array<{ box: Box; polys: Poly[] }> = []
  polys.forEach((p, i) => {
    const b = boxes[i], cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2
    if (cx > m.minX - padX && cx < m.maxX + padX && cy > m.minY - padY && cy < m.maxY + padY) {
      near.polys.push(p)
      Object.assign(near.box, { minX: Math.min(near.box.minX, b.minX), maxX: Math.max(near.box.maxX, b.maxX), minY: Math.min(near.box.minY, b.minY), maxY: Math.max(near.box.maxY, b.maxY) })
    } else far.push({ box: b, polys: [p] })
  })
  return [near, ...far]
}

/**
 * Dibuja la bandera tapando la caja del país. Se ajusta al ancho para que se vean todas las franjas (Francia
 * o Italia no se quedan en solo el blanco del centro) y se estira en vertical hasta el doble como mucho;
 * en países muy altos (Chile) se recorta por los lados. La proyección estira las longitudes 1/cos(lat), así
 * que la bandera se ensancha en el lienzo para verse con su forma real en la esfera.
 */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, b: Box, w: number, h: number) {
  const stretch = 1 / Math.max(Math.cos(((b.minY + b.maxY) / 2) * DEG), 0.2)
  const realW = (b.maxX - b.minX) / stretch, realH = b.maxY - b.minY
  const fh = Math.max(realH, (realW * 3) / 4)
  const fw = Math.max(realW, (fh * 4) / 3 / 2)
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2
  const pxW = (fw * stretch * w) / 360, pxH = (fh * h) / 180
  for (const shift of [0, -360, 360]) {
    ctx.drawImage(img, ((cx + shift + 180) / 360) * w - pxW / 2, ((90 - cy) / 180) * h - pxH / 2, pxW, pxH)
  }
}

let last: { key: string; tex: CanvasTexture } | null = null

/**
 * Crea la capa para los países indicados: [ISO alfa-2, id numérico]. Se reutiliza si no cambian.
 * `accent` rellena los países que no tienen bandera descargable.
 */
export async function flagOverlay(countries: ReadonlyArray<readonly [code: string, id: string]>, accent: string): Promise<CanvasTexture> {
  const { w, h } = size()
  const key = `${w}|${accent}|${countries.map((c) => c[0]).sort().join(',')}`
  if (last?.key === key) return last.tex
  const flags = await Promise.all(countries.map(([code]) => loadFlag(code)))
  if (last?.key === key) return last.tex // otra llamada igual terminó mientras se bajaban las banderas

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const k = w / 2048 // grosores pensados para 2048 px de ancho

  // Fronteras de todo el mundo, muy suaves: orientan sin ensuciar la foto de la Tierra.
  tracePolygons(ctx, allShapes(), w, h)
  ctx.lineWidth = 0.6 * k
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.stroke()

  countries.forEach(([, id], i) => {
    const img = flags[i]
    const polys = polygonsOf(id)
    if (!polys.length) return
    for (const group of flagGroups(polys)) {
      ctx.save()
      tracePolygons(ctx, group.polys.map((coordinates): Polygon => ({ type: 'Polygon', coordinates })), w, h)
      ctx.clip('evenodd')
      // Un poco translúcida: se intuye el mapa debajo y la bandera no «grita» sobre el globo.
      ctx.globalAlpha = 0.78
      if (img) drawCover(ctx, img, group.box, w, h)
      else {
        ctx.fillStyle = accent
        ctx.fillRect(0, 0, w, h)
      }
      ctx.restore()
    }
    // Borde blanco fino y semitransparente: delimita el país sin recargarlo.
    tracePolygons(ctx, polys.map((coordinates): Polygon => ({ type: 'Polygon', coordinates })), w, h)
    ctx.lineWidth = 1 * k
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.stroke()
  })

  // Países que no salen en el mapa (Malta, Singapur…): una «chapa» redonda con su bandera.
  countries.forEach(([, id], i) => {
    const dot = dotOf(id)
    if (!dot) return
    const x = ((dot[0] + 180) / 360) * w, y = ((90 - dot[1]) / 180) * h, r = 7 * k
    const stretch = 1 / Math.max(Math.cos(dot[1] * DEG), 0.2)
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(x, y, r * stretch, r, 0, 0, Math.PI * 2)
    ctx.clip()
    ctx.globalAlpha = 0.85
    if (flags[i]) ctx.drawImage(flags[i]!, x - r * 1.34 * stretch, y - r, r * 2.67 * stretch, r * 2)
    else { ctx.fillStyle = accent; ctx.fill() }
    ctx.restore()
    ctx.beginPath()
    ctx.ellipse(x, y, r * stretch, r, 0, 0, Math.PI * 2)
    ctx.lineWidth = 1 * k
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()
  })

  // La anterior se libera un poco después: la escena aún la usa hasta que React pinta la nueva.
  const old = last?.tex
  if (old) setTimeout(() => old.dispose(), 2000)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  last = { key, tex }
  return tex
}
