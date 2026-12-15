import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

/**
 * Router mínimo basado en el hash de la URL.
 * Se usa hash (#/sala/...) porque GitHub Pages no reescribe rutas a index.html.
 */
export function useHashRoute(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash)
}

export const navigate = (hash: string) => {
  window.location.hash = hash
}
