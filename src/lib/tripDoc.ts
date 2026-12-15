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

  const isMember = !!room?.members.some((m) => m.id === me.id && m.name === me.name && m.color === me.color)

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
      /** Se añade (o actualiza) como miembro del grupo. */
      join: () => sync.put('member', me.id, me),
    }
  }, [sync, me])

  return { room, ready: snap.ready, status: snap.status, isMember, ...actions }
}
