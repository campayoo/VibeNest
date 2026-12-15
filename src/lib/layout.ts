/**
 * Modelo de la distribución de la habitación y utilidades de colocación.
 * Las posiciones se ajustan a una cuadrícula de 0,5 m (snap-to-grid).
 */
import { SPECS, type FurnitureType } from '../three/furniture/specs'

export const ROOM_W = 6
export const ROOM_D = 6
export const CELL = 0.5

export interface Item {
  id: string
  type: FurnitureType
  /** Centro en planta (m). */
  x: number
  z: number
  /** Giro en cuartos de vuelta (0–3). */
  rot: number
  color: string
}

/** Huella en planta teniendo en cuenta el giro. */
export function footprint(type: FurnitureType, rot: number): [number, number] {
  const [w, d] = SPECS[type].size
  return rot % 2 ? [d, w] : [w, d]
}

/** Redondea un centro para que el borde del mueble caiga en la cuadrícula y no salga de la sala. */
export function snap(type: FurnitureType, rot: number, x: number, z: number): [number, number] {
  const [w, d] = footprint(type, rot)
  const axis = (v: number, size: number, room: number) => {
    const min = -room / 2 + size / 2
    const edge = Math.round((v - size / 2) / CELL) * CELL + size / 2
    return Math.min(Math.max(edge, min), -min)
  }
  return [axis(x, w, ROOM_W), axis(z, d, ROOM_D)]
}

/** ¿Se solapan dos muebles? Las piezas planas (alfombras) no bloquean. */
export function overlaps(a: Item, b: Item): boolean {
  if (SPECS[a.type].flat || SPECS[b.type].flat) return false
  const [aw, ad] = footprint(a.type, a.rot)
  const [bw, bd] = footprint(b.type, b.rot)
  return Math.abs(a.x - b.x) * 2 < aw + bw - 1e-6 && Math.abs(a.z - b.z) * 2 < ad + bd - 1e-6
}

/** Añade un mueble en el primer hueco libre (recorriendo la cuadrícula desde el fondo). */
export function addItem(layout: Item[], type: FurnitureType): Item[] {
  const base = { id: crypto.randomUUID(), type, rot: 0, color: SPECS[type].color }
  for (let z = -ROOM_D / 2; z <= ROOM_D / 2; z += CELL) {
    for (let x = -ROOM_W / 2; x <= ROOM_W / 2; x += CELL) {
      const [sx, sz] = snap(type, 0, x, z)
      const item = { ...base, x: sx, z: sz }
      if (!layout.some((o) => overlaps(item, o))) return [...layout, item]
    }
  }
  return [...layout, { ...base, x: 0, z: 0 }] // sala llena: lo deja en el centro
}

/** Crea una distribución a partir de una lista compacta [tipo, x, z, giro]. */
export function fromSpec(spec: Array<[FurnitureType, number, number, number?]>): Item[] {
  return spec.map(([type, x, z, rot = 0]) => {
    const [sx, sz] = snap(type, rot, x, z)
    return { id: crypto.randomUUID(), type, x: sx, z: sz, rot, color: SPECS[type].color }
  })
}

/** Distribución inicial de una sala nueva: habitación de estudiantes con hucha y pizarra. */
export const defaultLayout = () =>
  fromSpec([
    ['rug', 0.5, 0.5],
    ['bed', -2, -1.8],
    ['desk', 1.6, -2.6],
    ['chair', 1.6, -1.8, 2],
    ['plant', 2.7, 2.7],
    ['lamp', -2.7, 0.3],
    ['whiteboard', -0.4, -2.7],
    ['piggy', 2.7, -0.7],
    ['suitcase', 1.3, 1.3],
  ])
