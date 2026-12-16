/**
 * Modelo de dominio del viaje sobre los elementos sincronizados:
 * un elemento «meta» (nombre, estilo, datos del viaje) y un elemento por miembro.
 */
import { track } from './track'
import { useMemo } from 'react'
import { getSync, useTripSync } from '../sync/useTrip'
import { localizeActivity, type Activity } from './activities'
import { useI18n } from './i18n'
import { localizeTrip } from './localize'
import type { RoomDecor } from './decor'
import type { Expense } from './expenses'
import type { Photo } from './album'
import { defaultTrip, publicProfile, rememberTrip, type Profile, type Room, type Trip, type TripMode } from './rooms'

const META = 'meta'
const DECOR = 'decor'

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
/** Cada actividad es un elemento propio (dos personas pueden editar actividades distintas a la vez sin pisarse). */
const actId = (id: string) => `act:${id}`
/** Votos de cada miembro en su propio elemento, para que dos votos simultáneos no se pierdan. */
const voteId = (memberId: string) => `vote:${memberId}`

/**
 * Crea un viaje nuevo (se ve al instante y se sube por detrás). Desde una guía llega ya montado:
 * con destino, fechas y los planes repartidos.
 */
export function createTrip(code: string, name: string, mode: TripMode, me: Profile, trip: Trip = defaultTrip(), activities: Activity[] = []) {
  const sync = getSync(code)
  sync.put<TripMeta>('meta', META, { name: name || code, mode, createdAt: Date.now(), trip })
  sync.put<Profile>('member', me.id, publicProfile(me))
  for (const a of activities) sync.put('act', actId(a.id), a)
  rememberTrip(code, name || code)
  track('trip_create')
}

/*
 * Validación de lo que llega de la red. Cualquiera con el código puede escribir en el viaje, así que un
 * elemento mal formado (versión antigua, cliente roto o malicioso) se ignora en vez de romper la pantalla.
 */
type Rec = Record<string, unknown>
const isRecord = (d: unknown): boolean => typeof d === 'object' && d !== null && !Array.isArray(d)
function has(d: unknown, str: string[], num: string[] = []): boolean {
  if (!isRecord(d)) return false
  const r = d as Rec
  return str.every((k) => typeof r[k] === 'string') && num.every((k) => typeof r[k] === 'number' && Number.isFinite(r[k]))
}
const strings = (d: unknown): d is string[] => Array.isArray(d) && d.every((x) => typeof x === 'string')
const isProfile = (d: unknown) => has(d, ['id', 'name', 'color'])
const isActivity = (d: unknown) => has(d, ['id', 'title'], ['created'])
const isExpense = (d: unknown) => has(d, ['id', 'label', 'paidBy'], ['amount', 'created']) && strings((d as Rec).split)
const isPhoto = (d: unknown) => has(d, ['id', 'path', 'by'], ['created'])

/**
 * Hook principal del panel del viaje. `profile` es tu perfil; el hook devuelve `me`, tu identidad en
 * este viaje: normalmente la misma, pero si entraste aquí como invitado con otro id (`aliases`, otro
 * dispositivo antes de iniciar sesión) sigues siendo ese miembro, con tu maleta, votos y gastos.
 */
export function useTripDoc(code: string, profile: Profile) {
  const { sync, snap } = useTripSync(code)
  const { lang } = useI18n()

  const room = useMemo<Room | null>(() => {
    const meta = snap.items.get(META)
    if (!meta || meta.deleted || !isRecord(meta.data)) return null
    const members = [...snap.items.values()]
      .filter((i) => i.kind === 'member' && !i.deleted && isProfile(i.data))
      .map((i) => i.data as Profile)
    const m = meta.data as TripMeta
    // Destinos de la lista en el idioma de quien mira (lo creó otro miembro, quizá en otro idioma).
    const trip = localizeTrip({ ...defaultTrip(), ...(isRecord(m.trip) ? m.trip : {}) }, lang)
    return { code, ...m, name: typeof m.name === 'string' ? m.name : code, trip, members }
  }, [snap, code, lang])

  // Maletas de todos (para ver quién lleva cada cosa compartida).
  const packs = useMemo(() => {
    const map = new Map<string, PackState>()
    for (const i of snap.items.values()) {
      if (i.kind === 'pack' && !i.deleted && isRecord(i.data)) map.set(i.id.slice(5), { ...EMPTY_PACK, ...(i.data as PackState) })
    }
    return map
  }, [snap])

  // Pizarra (actividades y votos: actividad → quién la ha votado) y gastos compartidos.
  const { activities, votes, expenses, photos } = useMemo(() => {
    const acts: Activity[] = []
    const exps: Expense[] = []
    const pics: Photo[] = []
    const v = new Map<string, string[]>()
    for (const i of snap.items.values()) {
      if (i.deleted) continue
      if (i.kind === 'act') { if (isActivity(i.data)) acts.push(localizeActivity(i.data as Activity, lang)) }
      else if (i.kind === 'exp') { if (isExpense(i.data)) exps.push(i.data as Expense) }
      else if (i.kind === 'photo') { if (isPhoto(i.data)) pics.push(i.data as Photo) }
      else if (i.kind === 'vote' && strings(i.data)) for (const a of i.data as string[]) v.set(a, [...(v.get(a) ?? []), i.id.slice(5)])
    }
    return {
      activities: acts.sort((a, b) => a.created - b.created), votes: v,
      expenses: exps.sort((a, b) => b.created - a.created), photos: pics.sort((a, b) => a.created - b.created),
    }
  }, [snap, lang])

  // Votación de destino: destino → quién lo ha votado (un voto por persona).
  const destVotes = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const i of snap.items.values()) {
      if (i.kind === 'dvote' && !i.deleted && typeof i.data === 'string') map.set(i.data as string, [...(map.get(i.data as string) ?? []), i.id.slice(6)])
    }
    return map
  }, [snap])

  // Fechas comunes: los días que puede cada miembro.
  const availability = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const i of snap.items.values()) if (i.kind === 'avail' && !i.deleted && strings(i.data)) map.set(i.id.slice(6), new Set(i.data as string[]))
    return map
  }, [snap])

  // Decoración de la habitación (compartida por el grupo).
  const decor = useMemo(() => {
    const d = snap.items.get(DECOR)
    return d && !d.deleted && isRecord(d.data) ? (d.data as RoomDecor) : undefined
  }, [snap])

  const selfId = useMemo(() => {
    const ids = room?.members.map((m) => m.id) ?? []
    if (ids.includes(profile.id)) return profile.id
    return profile.aliases?.find((a) => ids.includes(a)) ?? profile.id
  }, [room, profile])
  const me = useMemo(() => (selfId === profile.id ? profile : { ...profile, id: selfId }), [profile, selfId])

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
      /** Crea o actualiza una actividad de la pizarra. */
      putActivity: (a: Activity) => sync.put('act', actId(a.id), a),
      removeActivity: (id: string) => sync.remove('act', actId(id)),
      /** Vota (o quita el voto) a una actividad. */
      toggleVote: (activity: string) => {
        const mine = (sync.getSnapshot().items.get(voteId(me.id))?.data as string[] | undefined) ?? []
        sync.put('vote', voteId(me.id), mine.includes(activity) ? mine.filter((x) => x !== activity) : [...mine, activity])
      },
      /** Gastos compartidos: cada uno es su propio elemento sincronizado. */
      putExpense: (e: Expense) => sync.put('exp', `exp:${e.id}`, e),
      removeExpense: (id: string) => sync.remove('exp', `exp:${id}`),
      /** Álbum: añade o actualiza una foto (pie, colgada en el tablero) y la quita del viaje. */
      putPhoto: (p: Photo) => sync.put('photo', `photo:${p.id}`, p),
      removePhoto: (id: string) => sync.remove('photo', `photo:${id}`),
      /** Guarda la decoración de la habitación (vacía = volver a la automática). */
      setDecor: (d: RoomDecor) => sync.put('decor', DECOR, d),
      /** Mi voto en la votación de destino. */
      voteDestination: (destId: string) => sync.put('dvote', `dvote:${me.id}`, destId),
      /** Guarda los días que puedo viajar. */
      setAvailability: (days: string[]) => sync.put('avail', `avail:${me.id}`, [...days].sort()),
      /** Se añade (o actualiza) como miembro del grupo. */
      join: () => sync.put('member', me.id, publicProfile(me)),
    }
  }, [sync, me])

  return { me, room, packs, activities, votes, expenses, photos, availability, destVotes, decor, ready: snap.ready, status: snap.status, isMember, ...actions }
}
