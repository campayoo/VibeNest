import { useSyncExternalStore } from 'react'
import { PROFILE_EVENT, PROFILE_KEY, loadProfile, type Profile } from './rooms'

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
