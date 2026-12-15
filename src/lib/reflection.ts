/**
 * La habitación como reflejo del viaje: genera los muebles a partir de los datos
 * (camas según el grupo, muebles según el modo, detalles y colores según el país, hucha, pizarra y maletas).
 */
import type { FurnitureType } from '../three/furniture/specs'
import { addItem, fromSpec, placeAt, type Item } from './layout'
import type { TripMode } from './rooms'
import { ROOM_STYLES, styleFor, type RoomStyleId } from './roomStyle'
import { flagTheme } from './theme'
import type { Interest } from '../data/destinations'

/** Muebles fijos de cada estilo de alojamiento. */
const BASE: Record<TripMode, Array<[FurnitureType, number, number, number?]>> = {
  low: [['wallmap', -3, 0, 3], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['lamp', -2.7, 2.7]],
  mid: [['wallmap', -3, 0, 3], ['rug', 0.5, 0.8], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['desk', 1.6, -2.6], ['plant', 2.7, 2.7], ['lamp', -2.7, 2.7]],
  high: [['wallmap', -3, 0, 3], ['rug', 0.5, 0.8], ['sofa', 0.6, 2.4, 2], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['desk', 1.6, -2.6], ['plant', 2.7, 2.7], ['plant', -2.7, 2.7], ['lamp', 2.7, 1.6]],
}

/** Máximo de camas/maletas que caben con holgura en la sala de 6×6 m. */
const MAX_PEOPLE = 8

export type BedType = Extract<FurnitureType, 'bed' | 'single' | 'bunk'>
export const BED_PLACES: Record<BedType, number> = { bed: 2, single: 1, bunk: 2 }

/**
 * Camas que necesita el grupo: parejas de plazas en literas (estilo «Ahorro») o camas dobles (resto)
 * y, si sobra una persona (o se viaja solo), una cama individual. Nunca una litera para uno.
 */
export function bedPlan(people: number, mode: TripMode): BedType[] {
  const n = Math.max(people, 1)
  const pair: BedType = mode === 'low' ? 'bunk' : 'bed'
  return [...Array<BedType>(Math.floor(n / 2)).fill(pair), ...(n % 2 ? ['single' as const] : [])]
}

/**
 * Distribución generada. Primero lo que refleja el viaje (camas y maletas del grupo, que siempre caben);
 * después los detalles del país en el primer hueco libre de los suyos (si no queda sitio, se omiten);
 * con destino, banderines con su bandera y un póster de la ciudad en la pared.
 */
export function reflectTrip(trip: { travelers: number; destination?: { flag?: string; tags?: Interest[] } }, mode: TripMode, style: RoomStyleId = styleFor(trip.destination)): Item[] {
  const people = Math.min(Math.max(trip.travelers, 1), MAX_PEOPLE)
  const { extras, palette } = ROOM_STYLES[style]
  let layout = fromSpec(BASE[mode])
  for (const bed of bedPlan(people, mode)) layout = addItem(layout, bed)
  for (let i = 0; i < people; i++) layout = addItem(layout, 'suitcase')
  for (const [type, spots] of extras) {
    for (const [x, z, rot] of spots) {
      const next = placeAt(layout, type, x, z, rot)
      if (next) { layout = next; break }
    }
  }
  const colors: Partial<Record<FurnitureType, string>> = { ...palette }
  if (trip.destination) {
    layout = [...layout, ...fromSpec([['bunting', -1.6, -3], ['poster', 2.45, -3]])]
    colors.poster = flagTheme(trip.destination.flag)?.accent
  }
  return layout.map((i) => ({ ...i, color: colors[i.type] ?? i.color }))
}
