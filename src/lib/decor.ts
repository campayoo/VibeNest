/**
 * Decoración de la habitación del viaje. La habitación se genera sola (reflection.ts) y encima
 * se guardan solo los cambios del grupo: muebles movidos, recoloreados, quitados o añadidos,
 * y colores de pared y suelo. Así sigue reflejando el viaje aunque cambie (más viajeros, otro estilo…).
 */
import { SPECS, type FurnitureType } from '../three/furniture/specs'
import type { RoomTheme } from '../three/theme'
import { addItem, collides, snap, type Item } from './layout'
import type { HouseFormId } from './houseForm'
import type { RoomStyleId } from './roomStyle'

export interface Placement {
  x: number
  z: number
  rot: number
}

export interface RoomDecor {
  moved?: Record<string, Placement>
  colors?: Record<string, string>
  removed?: string[]
  added?: Item[]
  wall?: string
  floor?: string
  /** Estilo elegido por el grupo (sin él, el del país del destino). */
  style?: RoomStyleId
  /** Tipo de casa elegido por el grupo (sin él, el que pide el viaje). */
  form?: HouseFormId
}

/** Objetos que forman parte del viaje (abren módulos o representan a personas): se pueden mover y pintar, no quitar. */
const LOCKED = new Set<FurnitureType>(['bed', 'single', 'bunk', 'suitcase', 'whiteboard', 'piggy', 'wallmap'])
export const canRemove = (type: FurnitureType) => !LOCKED.has(type)

/** Muebles que se pueden añadir desde el modo decorar. */
export const ADDABLE: FurnitureType[] = ['plant', 'lamp', 'rug', 'sofa', 'beanbag', 'shelf', 'desk', 'chair', 'lantern', 'pouf', 'lowtable', 'surfboard', 'skis']

/** Colores para muebles, paredes y suelos. */
export const ITEM_SWATCHES = ['#f5f2ec', '#8aa1b8', '#7c9bb5', '#2f8f83', '#4f8a4b', '#f59e0b', '#ef4444', '#f9a8d4', '#8b5cf6', '#334155', '#c49a6c', '#151518']
export const WALL_SWATCHES = ['#ece6dc', '#f3ede3', '#d9d6d0', '#dbe7f0', '#e3efe3', '#f6e1dc', '#f3e6c8', '#2f3b3a', '#3b3550']
export const FLOOR_SWATCHES = ['#c8a27a', '#9c9387', '#6b4a33', '#d9c3a0', '#a8a29e', '#7c6a5a']

/** Distribución final: la generada con los cambios aplicados. */
export function applyDecor(base: Item[], d: RoomDecor | undefined): Item[] {
  if (!d) return base
  const removed = new Set(d.removed)
  return [...base, ...(d.added ?? [])]
    .filter((i) => !removed.has(i.id))
    .map((i) => ({ ...i, ...d.moved?.[i.id], color: d.colors?.[i.id] ?? i.color }))
}

/** Paleta de la carcasa con los colores elegidos. */
export const decorTheme = (theme: RoomTheme, d: RoomDecor | undefined): RoomTheme => ({
  ...theme,
  wall: d?.wall ?? theme.wall,
  accentWall: d?.wall ?? theme.accentWall,
  floor: d?.floor ?? theme.floor,
})

const isAdded = (d: RoomDecor, id: string) => d.added?.some((i) => i.id === id)

/**
 * Coloca un mueble (ajustado a la cuadrícula). Devuelve null si choca con otro:
 * la interfaz lo deja donde estaba.
 */
export function placeItem(d: RoomDecor, layout: Item[], item: Item, p: Placement): RoomDecor | null {
  const [x, z] = snap(item.type, p.rot, p.x, p.z)
  const next = { ...item, x, z, rot: p.rot }
  if (collides(layout, next)) return null
  if (isAdded(d, item.id)) return { ...d, added: d.added!.map((i) => (i.id === item.id ? next : i)) }
  return { ...d, moved: { ...d.moved, [item.id]: { x, z, rot: p.rot } } }
}

/** Gira un cuarto de vuelta en su sitio (null si al girar choca con otro mueble). */
export const rotateItem = (d: RoomDecor, layout: Item[], item: Item) =>
  placeItem(d, layout, item, { x: item.x, z: item.z, rot: (item.rot + 1) % 4 })

export const recolorItem = (d: RoomDecor, item: Item, color: string): RoomDecor =>
  isAdded(d, item.id)
    ? { ...d, added: d.added!.map((i) => (i.id === item.id ? { ...i, color } : i)) }
    : { ...d, colors: { ...d.colors, [item.id]: color } }

export function removeItem(d: RoomDecor, item: Item): RoomDecor {
  if (isAdded(d, item.id)) return { ...d, added: d.added!.filter((i) => i.id !== item.id) }
  return { ...d, removed: [...(d.removed ?? []), item.id] }
}

/** Añade un mueble en el primer hueco libre. Devuelve también su id para seleccionarlo. */
export function addDecor(d: RoomDecor, layout: Item[], type: FurnitureType): { decor: RoomDecor; id: string } {
  const id = `u-${crypto.randomUUID().slice(0, 8)}`
  const item = addItem(layout, type, id).at(-1)!
  return { decor: { ...d, added: [...(d.added ?? []), { ...item, color: SPECS[type].color }] }, id }
}
