/**
 * Acceso React a los viajes sincronizados.
 * Mantiene una instancia de TripSync por código, compartida entre componentes y liberada al salir.
 */
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { TripSync } from './TripSync'

const registry = new Map<string, { sync: TripSync; refs: number }>()

/** Instancia de sincronización del viaje (se crea si no existe). */
export function getSync(code: string): TripSync {
  let entry = registry.get(code)
  if (!entry) {
    entry = { sync: new TripSync(code), refs: 0 }
    registry.set(code, entry)
  }
  return entry.sync
}

/** Suscribe el componente al viaje y devuelve su instantánea + la instancia para escribir. */
export function useTripSync(code: string) {
  const sync = useMemo(() => getSync(code), [code])
  useEffect(() => {
    const entry = registry.get(code)!
    entry.refs++
    return () => {
      entry.refs--
      // Pequeño margen para re-montajes (StrictMode, cambio de pestaña interna) sin cerrar el canal.
      setTimeout(() => {
        if (entry.refs === 0 && registry.get(code) === entry) {
          entry.sync.destroy()
          registry.delete(code)
        }
      }, 2000)
    }
  }, [code])
  const snap = useSyncExternalStore(sync.subscribeStore, sync.getSnapshot)
  return { sync, snap }
}
