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
