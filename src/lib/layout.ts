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

/**
 * Id estable para los muebles generados («bed-0», «suitcase-2»…): así los cambios de decoración
 * se siguen aplicando aunque la habitación se regenere (p. ej. al cambiar el número de viajeros).
 */
const stableId = (layout: Item[], type: FurnitureType) => `${type}-${layout.filter((i) => i.type === type).length}`

/** ¿Choca con algún otro mueble de la distribución (sin contarse a sí mismo)? */
export const collides = (layout: Item[], item: Item) => layout.some((o) => o.id !== item.id && overlaps(item, o))

/** Añade un mueble en el primer hueco libre (recorriendo la cuadrícula desde el fondo). */
export function addItem(layout: Item[], type: FurnitureType, id = stableId(layout, type)): Item[] {
  const base = { id, type, rot: 0, color: SPECS[type].color }
  for (let z = -ROOM_D / 2; z <= ROOM_D / 2; z += CELL) {
    for (let x = -ROOM_W / 2; x <= ROOM_W / 2; x += CELL) {
      const [sx, sz] = snap(type, 0, x, z)
      const item = { ...base, x: sx, z: sz }
      if (!collides(layout, item)) return [...layout, item]
    }
  }
  return [...layout, { ...base, x: 0, z: 0 }] // sala llena: lo deja en el centro
}

/** Añade un mueble en la posición pedida si cabe sin chocar; si no, devuelve null. */
export function placeAt(layout: Item[], type: FurnitureType, x: number, z: number, rot = 0): Item[] | null {
  const [sx, sz] = snap(type, rot, x, z)
  const item = { id: stableId(layout, type), type, x: sx, z: sz, rot, color: SPECS[type].color }
  return collides(layout, item) ? null : [...layout, item]
}

/** Crea una distribución a partir de una lista compacta [tipo, x, z, giro]. */
export function fromSpec(spec: Array<[FurnitureType, number, number, number?]>): Item[] {
  return spec.reduce<Item[]>((out, [type, x, z, rot = 0]) => {
    const [sx, sz] = snap(type, rot, x, z)
    return [...out, { id: stableId(out, type), type, x: sx, z: sz, rot, color: SPECS[type].color }]
  }, [])
}
