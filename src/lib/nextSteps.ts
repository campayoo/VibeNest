/**
 * «Qué falta»: los pasos para tener el viaje listo, calculados con lo que ya hay.
 * Es lógica pura (sin textos) para poder probarla y reutilizarla.
 */
import type { Activity } from './activities'
import { packProgress } from './packing'
import type { Room } from './rooms'

export type StepId = 'dest' | 'invite' | 'stay' | 'plans' | 'pack'

export interface NextStep {
  id: StepId
  done: boolean
  /** Cifra que acompaña al texto: personas en el grupo, planes con día, cosas marcadas… */
  count?: number
  total?: number
}

export function nextSteps(
  room: Room,
  activities: Activity[],
  pack: { checked: string[]; custom: Array<{ id: string }>; removed: string[] },
): NextStep[] {
  const { trip, members } = room
  const scheduled = activities.filter((a) => a.day != null).length
  const packed = packProgress(trip, pack)
  return [
    { id: 'dest', done: !!trip.destination },
    { id: 'invite', done: members.length > 1, count: members.length },
    { id: 'stay', done: !!trip.stay },
    { id: 'plans', done: scheduled > 0, count: scheduled },
    // La maleta cuenta como hecha a partir de la mitad: el resto se marca ya con la maleta abierta.
    { id: 'pack', done: packed.total > 0 && packed.done * 2 >= packed.total, count: packed.done, total: packed.total },
  ]
}
