/**
 * Sincronización invisible de un viaje entre todos los miembros.
 *
 * - Cada viaje es un conjunto de elementos (ajustes, miembros, gastos…) con «último cambio gana» por elemento,
 *   así dos personas editando cosas distintas nunca se pisan.
 * - Escritura optimista: el cambio se ve al instante, se guarda en el dispositivo y se envía por detrás
 *   (agrupando tecleos). Si no hay red, se reintenta solo al volver la conexión.
 * - Los demás lo reciben al momento por un canal Realtime; al volver a la pestaña o recuperar red se
 *   recarga todo para no perder nada.
 */
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from './supabase'

export interface SyncItem<T = unknown> {
  id: string
  kind: string
  data: T
  deleted: boolean
  /** Marca de tiempo ISO del último cambio (servidor si ya se guardó). */
  updated_at: string
}

export type SyncStatus = 'loading' | 'live' | 'offline'

export interface Snapshot {
  items: ReadonlyMap<string, SyncItem>
  status: SyncStatus
  /** Ya se sabe si el viaje existe (caché o servidor respondieron). */
  ready: boolean
}

const cacheKey = (code: string) => `vn.trip.${code}`
const pendingKey = (code: string) => `vn.pending.${code}`
const DEBOUNCE_MS = 350

export class TripSync {
  private items = new Map<string, SyncItem>()
  /** Cambios locales aún no confirmados por el servidor. */
  private pending = new Map<string, SyncItem>()
  private timers = new Map<string, ReturnType<typeof setTimeout>>()
  private listeners = new Set<() => void>()
  private channel: RealtimeChannel | null = null
  private snap: Snapshot
  private status: SyncStatus = 'loading'
  private ready = false
  private readonly code: string

  constructor(code: string) {
    this.code = code
    for (const it of this.readJSON<SyncItem[]>(cacheKey(code), [])) this.items.set(it.id, it)
    for (const it of this.readJSON<SyncItem[]>(pendingKey(code), [])) {
      this.pending.set(it.id, it)
      this.items.set(it.id, it)
    }
    this.ready = this.items.size > 0
    this.snap = this.makeSnap()
    if (!supabase) {
      this.ready = true
      this.setStatus('offline')
      return
    }
    this.subscribe()
    void this.refresh()
    window.addEventListener('online', this.onWake)
    document.addEventListener('visibilitychange', this.onWake)
  }

  // ——— API pública ———

  getSnapshot = () => this.snap

  subscribeStore = (cb: () => void) => {
    this.listeners.add(cb)
    return () => this.listeners.delete(cb)
  }

  /** Crea o actualiza un elemento. `debounce` agrupa cambios rápidos (tecleo) antes de enviarlos. */
  put<T>(kind: string, id: string, data: T, opts: { deleted?: boolean; debounce?: boolean } = {}) {
    const item: SyncItem<T> = { id, kind, data, deleted: !!opts.deleted, updated_at: new Date().toISOString() }
    this.items.set(id, item)
    this.pending.set(id, item)
    this.persist()
    this.emit()
    clearTimeout(this.timers.get(id))
    if (opts.debounce) this.timers.set(id, setTimeout(() => void this.flush(id), DEBOUNCE_MS))
    else void this.flush(id)
  }

  remove(kind: string, id: string) {
    this.put(kind, id, {}, { deleted: true })
  }

  destroy() {
    this.timers.forEach(clearTimeout)
    if (this.channel) void supabase?.removeChannel(this.channel)
    window.removeEventListener('online', this.onWake)
    document.removeEventListener('visibilitychange', this.onWake)
  }

  // ——— Internos ———

  private onWake = () => {
    if (document.visibilityState === 'visible') {
      void this.flushAll()
      void this.refresh()
    }
  }

  private subscribe() {
    this.channel = supabase!
      .channel(`trip:${this.code}`)
      .on('broadcast', { event: 'item' }, ({ payload }) => this.merge(payload as SyncItem))
      .subscribe((s) => {
        if (s === 'SUBSCRIBED') {
          this.setStatus('live')
          void this.refresh() // recupera lo que se haya perdido mientras no estábamos conectados
        } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') {
          this.setStatus('offline')
        }
      })
  }

  /** Descarga el viaje completo y lo fusiona con lo local. */
  private async refresh() {
    const { data, error } = await supabase!.rpc('get_trip', { p_code: this.code })
    if (error) return this.setStatus('offline')
    for (const row of data as SyncItem[]) this.merge(row, false)
    this.ready = true
    this.persist()
    this.emit()
  }

  /** Aplica un elemento remoto si es más nuevo y no tenemos un cambio local pendiente sobre él. */
  private merge(remote: SyncItem, notify = true) {
    if (this.pending.has(remote.id)) return
    const local = this.items.get(remote.id)
    if (local && local.updated_at > remote.updated_at) return
    this.items.set(remote.id, remote)
    if (notify) {
      this.persist()
      this.emit()
    }
  }

  private async flush(id: string) {
    const item = this.pending.get(id)
    if (!item || !supabase) return
    const { data, error } = await supabase.rpc('put_item', {
      p_code: this.code, p_id: item.id, p_kind: item.kind, p_data: item.data, p_deleted: item.deleted,
    })
    if (error) return this.setStatus('offline') // se reintentará al volver la red
    // Solo confirmamos si nadie lo cambió localmente mientras se enviaba.
    if (this.pending.get(id) !== item) return
    this.pending.delete(id)
    const saved = { ...item, updated_at: data as string }
    this.items.set(id, saved)
    this.persist()
    void this.channel?.send({ type: 'broadcast', event: 'item', payload: saved })
  }

  private flushAll() {
    return Promise.all([...this.pending.keys()].map((id) => this.flush(id)))
  }

  private setStatus(s: SyncStatus) {
    if (s === this.status) return
    this.status = s
    if (s === 'live') void this.flushAll()
    this.emit()
  }

  private persist() {
    localStorage.setItem(cacheKey(this.code), JSON.stringify([...this.items.values()]))
    localStorage.setItem(pendingKey(this.code), JSON.stringify([...this.pending.values()]))
  }

  private makeSnap(): Snapshot {
    return { items: new Map(this.items), status: this.status, ready: this.ready }
  }

  private emit() {
    this.snap = this.makeSnap()
    this.listeners.forEach((l) => l())
  }

  private readJSON<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '') as T
    } catch {
      return fallback
    }
  }
}

/** Comprueba en el servidor si existe un viaje con ese código (sin red: se asume que sí). */
export async function tripExists(code: string): Promise<boolean> {
  if (!supabase) return true
  const { data, error } = await supabase.rpc('get_trip', { p_code: code })
  return error ? true : (data as unknown[]).length > 0
}
