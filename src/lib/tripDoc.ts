/**
 * Modelo de dominio del viaje sobre los elementos sincronizados:
 * un elemento «meta» (nombre, estilo, datos del viaje) y un elemento por miembro.
 */
import { useMemo } from 'react'
import { getSync, useTripSync } from '../sync/useTrip'
import { defaultTrip, rememberTrip, type Profile, type Room, type Trip, type TripMode } from './rooms'

const META = 'meta'

export interface TripMeta {
  name: string
  mode: TripMode
  createdAt: number
  trip: Trip
}

/** Maleta de cada miembro: lo marcado, lo añadido a mano, lo quitado y los objetos compartidos que se ha pedido llevar. */
export interface PackState {
  checked: string[]
  custom: Array<{ id: string; label: string }>
  removed: string[]
  claims: string[]
}
export const EMPTY_PACK: PackState = { checked: [], custom: [], removed: [], claims: [] }
const packId = (memberId: string) => `pack:${memberId}`

/** Crea un viaje nuevo (se ve al instante y se sube por detrás). */
export function createTrip(code: string, name: string, mode: TripMode, me: Profile) {
  const sync = getSync(code)
  sync.put<TripMeta>('meta', META, { name: name || code, mode, createdAt: Date.now(), trip: defaultTrip() })
  sync.put<Profile>('member', me.id, me)
  rememberTrip(code, name || code)
}

/** Hook principal del panel del viaje. */
export function useTripDoc(code: string, me: Profile) {
  const { sync, snap } = useTripSync(code)

  const room = useMemo<Room | null>(() => {
    const meta = snap.items.get(META)
    if (!meta || meta.deleted) return null
    const members = [...snap.items.values()]
      .filter((i) => i.kind === 'member' && !i.deleted)
      .map((i) => i.data as Profile)
    const m = meta.data as TripMeta
    return { code, ...m, trip: { ...defaultTrip(), ...m.trip }, members }
  }, [snap, code])

  // Maletas de todos (para ver quién lleva cada cosa compartida).
  const packs = useMemo(() => {
    const map = new Map<string, PackState>()
    for (const i of snap.items.values()) {
      if (i.kind === 'pack' && !i.deleted) map.set(i.id.slice(5), { ...EMPTY_PACK, ...(i.data as PackState) })
    }
    return map
  }, [snap])

  const isMember = !!room?.members.some((m) => m.id === me.id && m.name === me.name && m.color === me.color && m.emoji === me.emoji)

  const actions = useMemo(() => {
    const currentMeta = () => sync.getSnapshot().items.get(META)?.data as TripMeta
    return {
      /** Cambia nombre o estilo. */
      setMeta: (patch: Partial<Omit<TripMeta, 'trip'>>) => sync.put('meta', META, { ...currentMeta(), ...patch }),
      /** Cambia datos del viaje; `debounce` para campos de texto. */
      setTrip: (patch: Partial<Trip>, debounce = false) => {
        const meta = currentMeta()
        sync.put('meta', META, { ...meta, trip: { ...meta.trip, ...patch } }, { debounce })
      },
      /** Guarda mi maleta. */
      setPack: (pack: PackState) => sync.put('pack', packId(me.id), pack),
      /** Se añade (o actualiza) como miembro del grupo. */
      join: () => sync.put('member', me.id, me),
    }
  }, [sync, me])

  return { room, packs, ready: snap.ready, status: snap.status, isMember, ...actions }
}
