/**
 * Texturas procedurales generadas en un <canvas> una sola vez (memoizadas).
 * Evitan descargar imágenes y mantienen la web ligera, pero dan el detalle
 * (vetas, juntas, grano) que hace que los materiales PBR parezcan reales.
 */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'

const cache = new Map<string, Texture>()

/** Crea (o reutiliza) una textura dibujada con `draw` sobre un canvas de `size` px. */
function canvasTexture(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, color = true) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!, size)
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.anisotropy = 8
  if (color) tex.colorSpace = SRGBColorSpace
  cache.set(key, tex)
  return tex
}

/** Generador pseudoaleatorio determinista (misma textura en cada carga). */
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
}

/** Ruido fino en escala de grises, base para grano de tela, yeso o madera. */
function speckle(ctx: CanvasRenderingContext2D, s: number, amount: number, seed: number) {
  const img = ctx.getImageData(0, 0, s, s)
  const r = rng(seed)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
}

/** Tarima de madera: tablas con tonos alternos, vetas y juntas. Neutra para teñir con `color`. */
export function woodPlanks(): Texture {
  return canvasTexture('planks', 512, (ctx, s) => {
    const r = rng(7)
    const rows = 8
    const h = s / rows
    for (let y = 0; y < rows; y++) {
      const offset = r() * s
      for (let x = -2; x < 2; x++) {
        const tone = 205 + r() * 40
        ctx.fillStyle = `rgb(${tone},${tone},${tone})`
        ctx.fillRect(offset + x * (s / 2), y * h, s / 2, h)
        // Vetas longitudinales
        ctx.strokeStyle = `rgba(0,0,0,0.07)`
        for (let g = 0; g < 6; g++) {
          ctx.beginPath()
          const gy = y * h + r() * h
          ctx.moveTo(offset + x * (s / 2), gy)
          ctx.bezierCurveTo(offset + x * (s / 2) + 80, gy + 3, offset + x * (s / 2) + 160, gy - 3, offset + (x + 1) * (s / 2), gy)
          ctx.stroke()
        }
        // Junta vertical entre tablas
        ctx.fillStyle = 'rgba(0,0,0,0.35)'
        ctx.fillRect(offset + x * (s / 2), y * h, 2, h)
      }
      ctx.fillStyle = 'rgba(0,0,0,0.4)'
      ctx.fillRect(0, y * h, s, 2)
    }
    speckle(ctx, s, 14, 3)
  })
}

/** Grano suave tipo tela/yeso, en gris claro para multiplicar con el color del material. */
export function softGrain(): Texture {
  return canvasTexture('grain', 256, (ctx, s) => {
    ctx.fillStyle = '#e6e6e6'
    ctx.fillRect(0, 0, s, s)
    speckle(ctx, s, 28, 11)
  })
}

/** Baldosas cuadradas con juntas claras y leve variación de tono (barro, azulejo, zellige). */
export function floorTiles(): Texture {
  return canvasTexture('tiles', 512, (ctx, s) => {
    const r = rng(19)
    const n = 6
    const t = s / n
    ctx.fillStyle = '#f2f2f2'
    ctx.fillRect(0, 0, s, s)
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const tone = 200 + r() * 45
        ctx.fillStyle = `rgb(${tone},${tone},${tone})`
        ctx.fillRect(x * t + 3, y * t + 3, t - 6, t - 6)
      }
    }
    speckle(ctx, s, 18, 5)
  })
}

/** Tatami: esteras rectangulares con trenzado fino y ribete oscuro. */
export function tatami(): Texture {
  return canvasTexture('tatami', 512, (ctx, s) => {
    const half = s / 2
    // Dos esteras de 1×2 en cada mitad, giradas entre sí como en una sala japonesa.
    const mats: Array<[number, number, number, number, boolean]> = [
      [0, 0, half, s, true], [half, 0, half, half, false], [half, half, half, half, false],
    ]
    for (const [x, y, w, h, vertical] of mats) {
      ctx.fillStyle = '#dcdcdc'
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = 'rgba(0,0,0,0.08)'
      ctx.lineWidth = 1
      for (let i = 0; i < (vertical ? w : h); i += 3) {
        ctx.beginPath()
        if (vertical) { ctx.moveTo(x + i, y); ctx.lineTo(x + i, y + h) } else { ctx.moveTo(x, y + i); ctx.lineTo(x + w, y + i) }
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(40,30,20,0.55)'
      ctx.lineWidth = 8
      ctx.strokeRect(x + 4, y + 4, w - 8, h - 8)
    }
    speckle(ctx, s, 10, 23)
  })
}

/** Hormigón pulido: nubes suaves de tono y poros. */
export function concrete(): Texture {
  return canvasTexture('concrete', 256, (ctx, s) => {
    const r = rng(31)
    ctx.fillStyle = '#dedede'
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 40; i++) {
      const tone = 190 + r() * 60
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.25)`
      ctx.beginPath()
      ctx.arc(r() * s, r() * s, 10 + r() * 40, 0, Math.PI * 2)
      ctx.fill()
    }
    speckle(ctx, s, 22, 41)
  })
}

/*
 * Texturas de las casas (house/). Se dibujan para una cara de pared completa (unos 6 × 2,6–3 m)
 * con repetición 1: las caras de una caja reciben la textura entera, así ladrillos y piedras
 * salen con su tamaño real sin calcular UV a mano.
 */

/** Ladrillo visto: hiladas de 7,5 cm a matajuntas, con tonos sueltos y llagas claras. */
export function bricks(): Texture {
  return canvasTexture('bricks', 1024, (ctx, s) => {
    const r = rng(53)
    const rows = 40
    const cols = 25
    const h = s / rows
    const w = s / cols
    ctx.fillStyle = '#d9d4cc' // mortero
    ctx.fillRect(0, 0, s, s)
    for (let y = 0; y < rows; y++) {
      const shift = y % 2 ? w / 2 : 0
      for (let x = -1; x < cols; x++) {
        const tone = 170 + r() * 70
        ctx.fillStyle = `rgb(${tone},${tone * 0.97},${tone * 0.95})`
        ctx.fillRect(x * w + shift + 2, y * h + 2, w - 4, h - 4)
      }
    }
    speckle(ctx, s, 26, 59)
  })
}

/** Mampostería: piedras irregulares por hiladas de alto variable, con juntas oscuras. */
export function stones(): Texture {
  return canvasTexture('stones', 512, (ctx, s) => {
    const r = rng(61)
    ctx.fillStyle = '#7d776f'
    ctx.fillRect(0, 0, s, s)
    let y = 0
    while (y < s) {
      const h = 26 + r() * 22
      let x = -r() * 40
      while (x < s) {
        const w = 34 + r() * 48
        const tone = 160 + r() * 70
        ctx.fillStyle = `rgb(${tone},${tone * 0.96},${tone * 0.9})`
        ctx.beginPath()
        ctx.roundRect(x + 3, y + 3 + r() * 3, w - 6, h - 6 - r() * 3, 9)
        ctx.fill()
        x += w
      }
      y += h
    }
    speckle(ctx, s, 30, 67)
  })
}

/**
 * Cubierta vista desde arriba: canales que bajan por la pendiente (eje v). `kind` 'tiles' son tejas
 * árabes redondeadas; 'thatch', paja con hebras.
 */
export function roofing(kind: 'tiles' | 'thatch'): Texture {
  return canvasTexture(`roof-${kind}`, 512, (ctx, s) => {
    const r = rng(kind === 'tiles' ? 71 : 73)
    if (kind === 'tiles') {
      const cols = 30
      const w = s / cols
      for (let x = 0; x < cols; x++) {
        const g = ctx.createLinearGradient(x * w, 0, (x + 1) * w, 0)
        const tone = 200 + r() * 40
        g.addColorStop(0, `rgb(${tone * 0.6},${tone * 0.6},${tone * 0.6})`)
        g.addColorStop(0.5, `rgb(${tone},${tone},${tone})`)
        g.addColorStop(1, `rgb(${tone * 0.55},${tone * 0.55},${tone * 0.55})`)
        ctx.fillStyle = g
        ctx.fillRect(x * w, 0, w, s)
      }
      // Solape de cada fila de tejas
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      for (let y = 0; y < 3; y++) ctx.fillRect(0, (y * s) / 3, s, 5)
    } else {
      ctx.fillStyle = '#cfcfcf'
      ctx.fillRect(0, 0, s, s)
      for (let i = 0; i < 1400; i++) {
        const tone = 150 + r() * 105
        ctx.strokeStyle = `rgba(${tone},${tone},${tone},0.8)`
        ctx.lineWidth = 1 + r() * 2
        const x = r() * s
        const y = r() * s
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + (r() - 0.5) * 8, y + 40 + r() * 60)
        ctx.stroke()
      }
    }
    speckle(ctx, s, 16, 79)
  })
}

/** Fachada de edificio para el skyline: ventanas en rejilla, unas encendidas y otras no. */
export function facade(): Texture {
  return canvasTexture('facade', 256, (ctx, s) => {
    const r = rng(83)
    ctx.fillStyle = '#e4e4e4'
    ctx.fillRect(0, 0, s, s)
    const n = 8
    const c = s / n
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n / 2; x++) {
        ctx.fillStyle = r() < 0.3 ? '#fff1c7' : '#6f7884'
        ctx.fillRect(x * c * 2 + c * 0.45, y * c + c * 0.25, c * 1.1, c * 0.55)
      }
    }
    speckle(ctx, s, 12, 89)
  })
}
