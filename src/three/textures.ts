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
