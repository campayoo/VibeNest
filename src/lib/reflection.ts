/**
 * La habitación como reflejo del viaje: genera los muebles a partir de los datos
 * (una cama por viajero, estilo según el modo, hucha, pizarra y maletas).
 */
import type { FurnitureType } from '../three/furniture/specs'
import { addItem, fromSpec, type Item } from './layout'
import type { Trip, TripMode } from './rooms'

/** Muebles fijos de cada estilo de alojamiento. */
const BASE: Record<TripMode, Array<[FurnitureType, number, number, number?]>> = {
  low: [['wallmap', -3, 0, 3], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['lamp', -2.7, 2.7]],
  mid: [['wallmap', -3, 0, 3], ['rug', 0.5, 0.8], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['desk', 1.6, -2.6], ['plant', 2.7, 2.7], ['lamp', -2.7, 2.7]],
  high: [['wallmap', -3, 0, 3], ['rug', 0.5, 0.8], ['sofa', 0.6, 2.4, 2], ['whiteboard', -0.4, -2.7], ['piggy', 2.7, -0.7], ['desk', 1.6, -2.6], ['plant', 2.7, 2.7], ['plant', -2.7, 2.7], ['lamp', 2.7, 1.6]],
}

/** Máximo de camas/maletas que caben con holgura en la sala de 6×6 m. */
const MAX_PEOPLE = 8

export function reflectTrip(trip: Pick<Trip, 'travelers'>, mode: TripMode): Item[] {
  const people = Math.min(Math.max(trip.travelers, 1), MAX_PEOPLE)
  let layout = fromSpec(BASE[mode])
  // Low-Cost: literas (2 por litera) · Equilibrado y High-Cost: camas dobles (2 por cama).
  const bed: FurnitureType = mode === 'low' ? 'bunk' : 'bed'
  for (let i = 0; i < Math.ceil(people / 2); i++) layout = addItem(layout, bed)
  for (let i = 0; i < people; i++) layout = addItem(layout, 'suitcase')
  return layout
}
