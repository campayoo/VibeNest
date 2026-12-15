import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

/**
 * Contador para volver a pintar la ruta sin que cambie el hash: al abrir un enlace de invitación
 * (#/sala/CÓDIGO) sin perfil se ve el acceso; tras poner el nombre hay que entrar en la misma ruta.
 */
let tick = 0
const snapshot = () => `${tick}|${window.location.hash}`

/**
 * Router mínimo basado en el hash de la URL.
 * Se usa hash (#/sala/...) porque GitHub Pages no reescribe rutas a index.html.
 */
export function useHashRoute(): string {
  return useSyncExternalStore(subscribe, snapshot).replace(/^\d+\|/, '')
}

export const navigate = (hash: string) => {
  if (window.location.hash === hash) {
    tick++
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else window.location.hash = hash
}
