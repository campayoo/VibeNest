import { useSyncExternalStore } from 'react'
import { PROFILE_EVENT, PROFILE_KEY, RECENT_EVENT, RECENT_KEY, loadProfile, loadRecent, type Profile, type RecentTrip } from './rooms'

/** Ruta de tu perfil (quién eres, cuenta y preferencias): siempre a un toque desde el avatar de arriba a la derecha. */
export const PROFILE_HREF = '#/perfil'
export const isProfileRoute = (hash: string) => hash.startsWith(PROFILE_HREF)
/** Ruta de «Mi mundo» (tus países en el globo y tu pasaporte). #/yo se sigue aceptando por los enlaces antiguos. */
export const WORLD_HREF = '#/mundo'
export const isWorldRoute = (hash: string) => hash.startsWith(WORLD_HREF) || hash.startsWith('#/yo')

/** Último perfil leído y su texto: misma referencia mientras no cambie (useSyncExternalStore lo exige). */
let cache: { raw: string | null; value: Profile | null } = { raw: null, value: null }

function snapshot(): Profile | null {
  const raw = localStorage.getItem(PROFILE_KEY)
  if (raw !== cache.raw) cache = { raw, value: loadProfile() }
  return cache.value
}

function subscribe(cb: () => void) {
  window.addEventListener(PROFILE_EVENT, cb)
  window.addEventListener('storage', cb) // otra pestaña
  return () => {
    window.removeEventListener(PROFILE_EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

/** Tu perfil (apodo, color, emoji), al día en toda la app: cabecera, barra inferior y página de perfil. */
export function useProfile(): Profile | null {
  return useSyncExternalStore(subscribe, snapshot, () => null)
}

/** Lista de viajes y su texto (misma referencia mientras no cambie). */
let recentCache: { raw: string | null; value: RecentTrip[] } = { raw: null, value: [] }
function recentSnapshot(): RecentTrip[] {
  const raw = localStorage.getItem(RECENT_KEY)
  if (raw !== recentCache.raw) recentCache = { raw, value: loadRecent() }
  return recentCache.value
}

/** «Tus viajes», al día: se repinta al abrir o quitar un viaje y cuando llegan los de tu cuenta. */
export function useRecent(): RecentTrip[] {
  return useSyncExternalStore((cb) => {
    window.addEventListener(RECENT_EVENT, cb)
    window.addEventListener('storage', cb)
    return () => {
      window.removeEventListener(RECENT_EVENT, cb)
      window.removeEventListener('storage', cb)
    }
  }, recentSnapshot, () => [])
}
