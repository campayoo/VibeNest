/**
 * La habitación como reflejo del viaje: genera los muebles a partir de los datos
 * (camas según el grupo, muebles según el modo, detalles y colores según el país, hucha, pizarra y maletas).
 */
import { SPECS, type FurnitureType } from '../three/furniture/specs'
import { addItem, CELL, fromSpec, placeAt, ROOM_D, ROOM_W, type Item } from './layout'
import type { TripMode } from './rooms'
import { ROOM_STYLES, styleFor, type RoomStyleId } from './roomStyle'
import { flagTheme } from './theme'
import type { Interest } from '../data/destinations'

/**
 * Muebles por zonas, como se amueblaría de verdad un cuarto compartido:
 * - dormir: las camas con el cabecero contra la pared izquierda, una tras otra desde el fondo,
 *   y la maleta de cada uno a los pies de su cama;
 * - trabajar: escritorio y silla bajo la ventana, pizarra y hucha a su derecha;
 * - estar: alfombra (y sofá en el ático) delante, en la zona libre junto a la entrada.
 * El mapa cuelga de la pared izquierda por delante de las camas. Lo que no quepa (con 7-8 personas
 * las camas ocupan toda la pared) se prueba en el siguiente hueco de su lista o se omite.
 */
type Spot = [number, number, number?]
const ZONES: Record<TripMode, Array<[FurnitureType, Spot[]]>> = {
  low: [['lamp', [[-2.75, 2.75], [2.75, 2.75]]]],
  mid: [
    ['desk', [[0.75, -2.65]]], ['chair', [[0.75, -1.95, 2]]], ['rug', [[0.75, 1.5]]],
    ['plant', [[2.75, 2.75]]], ['lamp', [[-2.75, 2.75], [-0.25, 2.75]]],
  ],
  high: [
    ['desk', [[0.75, -2.65]]], ['chair', [[0.75, -1.95, 2]]], ['rug', [[0.75, 1.5]]], ['sofa', [[0.75, 2.55, 2]]],
    ['plant', [[2.75, 2.75]]], ['plant', [[-2.75, 2.75], [2.75, -0.25]]], ['lamp', [[2.25, 2.75], [-0.25, 2.75]]],
  ],
}
/** Lo que abre partes del viaje: siempre en sitios que las camas nunca ocupan. */
const ALWAYS: Array<[FurnitureType, number, number, number?]> = [['wallmap', -3, 1.5, 3], ['whiteboard', 2.4, -2.75], ['piggy', 2.75, -1.25]]

/** Pone `type` en el primer sitio libre de la lista; si no cabe en ninguno, deja la distribución igual. */
function placeFirst(layout: Item[], type: FurnitureType, spots: Spot[]): Item[] {
  for (const [x, z, rot] of spots) {
    const next = placeAt(layout, type, x, z, rot)
    if (next) return next
  }
  return layout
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
  let layout = fromSpec(ALWAYS)
  // Zona de dormir: camas giradas (cabecero a −x) apiladas desde el fondo y maletas a los pies.
  const beds = bedPlan(people, mode)
  // Si sobra pared, se deja medio metro entre camas (paso para levantarse) en vez de juntarlas.
  const used = beds.reduce((sum, b) => sum + SPECS[b].size[0], 0)
  const gap = ROOM_D - used >= (beds.length - 1) * CELL + 1 ? CELL : 0
  let z = -ROOM_D / 2
  let bag = 0
  for (const bed of beds) {
    const [width, len] = SPECS[bed].size
    // Primera casilla de la cuadrícula libre a los pies de la cama.
    const foot = Math.ceil((-ROOM_W / 2 + len) / CELL) * CELL + CELL / 2
    layout = placeAt(layout, bed, -ROOM_W / 2 + len / 2, z + width / 2, 3) ?? addItem(layout, bed)
    for (let p = 0; p < BED_PLACES[bed] && bag < people; p++, bag++) {
      layout = placeAt(layout, 'suitcase', foot, z + 0.25 + p * (width > 1 ? 0.75 : 0.5)) ?? addItem(layout, 'suitcase')
    }
    z += width + gap
  }
  for (; bag < people; bag++) layout = addItem(layout, 'suitcase')
  for (const [type, spots] of ZONES[mode]) layout = placeFirst(layout, type, spots)
  for (const [type, spots] of extras) layout = placeFirst(layout, type, spots)
  const colors: Partial<Record<FurnitureType, string>> = { ...palette }
  if (trip.destination) {
    layout = [...layout, ...fromSpec([['bunting', -1.6, -3], ['poster', -0.4, -3]])]
    colors.poster = flagTheme(trip.destination.flag)?.accent
  }
  return layout.map((i) => ({ ...i, color: colors[i.type] ?? i.color }))
}
