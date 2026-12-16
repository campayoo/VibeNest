/**
 * Historias para compartir (1080×1920, formato de stories de Instagram/TikTok) pintadas en un canvas:
 * el tablero de corcho del viaje con la foto del destino, notas clavadas e hilo rojo.
 * Sirve para el plan (antes del viaje) y para el resumen al volver («wrapped»).
 * Aquí solo se dibuja: los textos llegan ya traducidos y calculados desde la interfaz.
 */
import { track } from './track'
import type { Profile } from './rooms'

export interface StoryNote {
  label: string
  value: string
  sub?: string
}

export interface StoryInput {
  /** Línea pequeña de arriba («EL PLAN», «NUESTRO VIAJE»). */
  kicker: string
  title: string
  /** Pie de la polaroid: «🇵🇹 Lisboa». */
  caption: string
  flag: string
  photo?: string | null
  /** Sello rojo sobre la foto («OBJETIVO», «MISIÓN CUMPLIDA»). */
  stamp: string
  crew: Profile[]
  crewLabel: string
  /** Fichas (hasta 4), en dos columnas. */
  notes: StoryNote[]
  /** Pósits amarillos (hasta 3): etiqueta y líneas. */
  stickies: Array<{ label: string; lines: string[] }>
  footer: string
}

const W = 1080
const H = 1920
const DISPLAY = '"Fraunces Variable", Georgia, serif'
const SANS = '"Inter Variable", system-ui, sans-serif'
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace'
const RED = '#c81e28'

/** Aleatorio con semilla: el corcho y los giros salen siempre igual para el mismo viaje. */
function rng(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296
}

/** Carga una imagen con CORS (Wikimedia lo permite) para poder exportar el canvas; si falla, sin foto. */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
    setTimeout(() => resolve(null), 6000)
  })
}

/** Corta un texto en líneas que quepan en `max` px (como mucho `lines`, con «…»). */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lines: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width <= max || !line) line = test
    else {
      out.push(line)
      line = word
    }
  }
  if (line) out.push(line)
  if (out.length > lines) {
    out.length = lines
    out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, '…')
  }
  return out
}

function cork(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#b07d52'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = rand() < 0.6 ? 'rgba(60,35,15,.35)' : 'rgba(255,230,190,.28)'
    ctx.fillRect(rand() * W, rand() * H, 2.2, 2.2)
  }
  const v = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.25, W / 2, H * 0.45, H * 0.75)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(40,20,5,.55)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)
  // Marco de madera.
  ctx.lineWidth = 34
  ctx.strokeStyle = '#6b4428'
  ctx.strokeRect(17, 17, W - 34, H - 34)
  ctx.lineWidth = 6
  ctx.strokeStyle = '#4a2d18'
  ctx.strokeRect(37, 37, W - 74, H - 74)
}

function pin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.45)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 5
  const g = ctx.createRadialGradient(x - 5, y - 6, 2, x, y, 16)
  g.addColorStop(0, '#ff8a8a')
  g.addColorStop(0.55, '#c81e28')
  g.addColorStop(1, '#7a0d14')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, 15, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Papel girado con sombra; `draw` pinta dentro con el origen en su esquina superior izquierda. */
function paper(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rot: number, fill: string | CanvasGradient, draw: () => void) {
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate((rot * Math.PI) / 180)
  ctx.translate(-w / 2, -h / 2)
  ctx.shadowColor = 'rgba(0,0,0,.4)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 12
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, w, h)
  ctx.shadowColor = 'transparent'
  draw()
  ctx.restore()
}

function ruled(ctx: CanvasRenderingContext2D, w: number, h: number, from: number) {
  ctx.strokeStyle = 'rgba(59,130,246,.2)'
  ctx.lineWidth = 2
  for (let y = from; y < h - 8; y += 40) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}

function thread(ctx: CanvasRenderingContext2D, [x0, y0]: number[], [x1, y1]: number[]) {
  const sag = Math.min(90, Math.hypot(x1 - x0, y1 - y0) * 0.12)
  ctx.save()
  ctx.strokeStyle = RED
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.shadowColor = 'rgba(0,0,0,.4)'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 3
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1)
  ctx.stroke()
  ctx.restore()
}

/** Pinta la historia y la devuelve como PNG. */
export async function renderStory(s: StoryInput): Promise<Blob> {
  await Promise.all([`600 40px ${DISPLAY}`, `500 40px ${SANS}`, `700 40px ${SANS}`].map((f) => document.fonts.load(f).catch(() => null)))
  const img = s.photo ? await loadImage(s.photo) : null
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const rand = rng(s.title + s.caption)
  const tilt = () => (rand() - 0.5) * 6
  cork(ctx, rand)

  // Cabecera.
  ctx.fillStyle = 'rgba(255,245,230,.85)'
  ctx.font = `600 30px ${MONO}`
  ctx.textAlign = 'center'
  ctx.fillText(s.kicker.toUpperCase().split('').join(' '), W / 2, 120)
  ctx.fillStyle = '#fff7ea'
  ctx.font = `600 76px ${DISPLAY}`
  ctx.fillText(wrap(ctx, s.title, W - 160, 1)[0], W / 2, 205)

  // Polaroid del destino.
  const px = 190, py = 260, pw = 700, ph = 640
  paper(ctx, px, py, pw, ph, -2, '#ffffff', () => {
    const iw = pw - 48, ih = 480
    ctx.fillStyle = '#d6d0c8'
    ctx.fillRect(24, 24, iw, ih)
    if (img) {
      const scale = Math.max(iw / img.width, ih / img.height)
      const sw = iw / scale, sh = ih / scale
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 24, 24, iw, ih)
    } else {
      ctx.font = `200px ${SANS}`
      ctx.textAlign = 'center'
      ctx.fillText(s.flag, pw / 2, 24 + ih / 2 + 70)
    }
    ctx.fillStyle = '#1c1917'
    ctx.font = `600 58px ${DISPLAY}`
    ctx.textAlign = 'center'
    ctx.fillText(wrap(ctx, s.caption, pw - 60, 1)[0], pw / 2, ph - 58)
    // Sello.
    ctx.save()
    ctx.translate(pw - 170, 92)
    ctx.rotate(0.21)
    ctx.font = `800 40px ${MONO}`
    const label = s.stamp.toUpperCase()
    const sw = ctx.measureText(label).width + 40
    ctx.strokeStyle = 'rgba(220,38,38,.9)'
    ctx.lineWidth = 7
    ctx.strokeRect(-sw / 2, -36, sw, 66)
    ctx.fillStyle = 'rgba(220,38,38,.9)'
    ctx.fillText(label, 0, 12)
    ctx.restore()
  })
  const origin = [W / 2, py + ph - 4]

  // Fichas en dos columnas y pósits debajo.
  const colX = [90, 560], cw = 430
  const pins: number[][] = []
  // Las notas se pintan después de los hilos: así el hilo pasa por debajo y solo se ve entre notas.
  const later: Array<() => void> = []
  const crewY = 950
  const crewTilt = tilt()
  later.push(() => paper(ctx, colX[0], crewY, cw, 220, crewTilt, '#ffffff', () => {
    ctx.fillStyle = '#efebe6'
    ctx.fillRect(18, 18, cw - 36, 130)
    s.crew.slice(0, 6).forEach((m, i) => {
      const cx = 70 + i * 62, cy = 83
      ctx.fillStyle = m.color
      ctx.beginPath()
      ctx.arc(cx, cy, 34, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = m.emoji ? `38px ${SANS}` : `700 32px ${SANS}`
      ctx.textAlign = 'center'
      ctx.fillText(m.emoji ?? m.name.slice(0, 1).toUpperCase(), cx, cy + 12)
    })
    ctx.fillStyle = '#44403c'
    ctx.font = `600 26px ${MONO}`
    ctx.fillText(s.crewLabel.toUpperCase(), cw / 2, 196)
  }))
  pins.push([colX[0] + cw / 2, crewY + 4])

  const noteAt = (n: StoryNote, x: number, y: number) => {
    const h = 230
    const rot = tilt()
    later.push(() => paper(ctx, x, y, cw, h, rot, '#fffdf6', () => {
      ruled(ctx, cw, h, 90)
      ctx.textAlign = 'left'
      ctx.fillStyle = '#78716c'
      ctx.font = `600 24px ${MONO}`
      ctx.fillText(n.label.toUpperCase(), 26, 52)
      ctx.strokeStyle = 'rgba(244,114,182,.7)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(26, 68)
      ctx.lineTo(cw - 26, 68)
      ctx.stroke()
      ctx.fillStyle = '#1c1917'
      ctx.font = `600 50px ${DISPLAY}`
      wrap(ctx, n.value, cw - 52, 2).forEach((l, i) => ctx.fillText(l, 26, 130 + i * 52))
      if (n.sub) {
        ctx.fillStyle = '#57534e'
        ctx.font = `500 26px ${SANS}`
        ctx.fillText(wrap(ctx, n.sub, cw - 52, 1)[0], 26, h - 26)
      }
    }))
    pins.push([x + cw / 2, y + 4])
  }
  const slots = [[colX[1], crewY], [colX[0], 1210], [colX[1], 1210]]
  s.notes.slice(0, 3).forEach((n, i) => noteAt(n, slots[i][0], slots[i][1]))

  const stickies = s.stickies.slice(0, 3)
  const sw = stickies.length ? (W - 180 - (stickies.length - 1) * 30) / stickies.length : 0
  stickies.forEach((st, i) => {
    const x = 90 + i * (sw + 30), y = 1480, h = 270
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#fde68a')
    g.addColorStop(1, '#fcd34d')
    const rot = tilt()
    later.push(() => paper(ctx, x, y, sw, h, rot, g, () => {
      ctx.textAlign = 'left'
      ctx.fillStyle = '#57534e'
      ctx.font = `600 24px ${MONO}`
      ctx.fillText(st.label.toUpperCase(), 22, 46)
      ctx.fillStyle = '#1c1917'
      ctx.font = `600 ${stickies.length > 2 ? 26 : 30}px ${SANS}`
      let y2 = 92
      for (const line of st.lines.slice(0, 3)) {
        for (const l of wrap(ctx, `· ${line}`, sw - 40, 2)) {
          if (y2 > h - 16) break
          ctx.fillText(l, 22, y2)
          y2 += 36
        }
      }
    }))
    pins.push([x + sw / 2, y + 4])
  })

  for (const p of pins) thread(ctx, origin, p)
  for (const draw of later) draw()
  for (const p of [origin, ...pins]) pin(ctx, p[0], p[1])

  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,245,230,.9)'
  ctx.font = `600 30px ${SANS}`
  ctx.fillText(s.footer, W / 2, H - 92)

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png'))
}

/** Comparte la imagen con el menú del sistema (móvil) o la descarga (ordenador). */
export async function shareStory(blob: Blob, name: string, text: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], `${name}.png`, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text })
      track('story_share')
      return 'shared'
    } catch {
      /* cancelado: se ofrece la descarga igualmente */
    }
  }
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  return 'downloaded'
}
