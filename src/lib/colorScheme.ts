/**
 * Modo claro (por defecto) u oscuro. Se guarda en el dispositivo y se aplica con la clase `.dark` en <html>
 * (index.html lo aplica antes de pintar para que no haya parpadeo).
 */
import { useSyncExternalStore } from 'react'
import { PREFS_REMOTE_EVENT, writePref } from './prefs'

export type Scheme = 'light' | 'dark'
const KEY = 'vn.scheme'
const listeners = new Set<() => void>()

const current = (): Scheme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** Pinta el modo en la página (sin guardarlo). */
function apply(s: Scheme) {
  document.documentElement.classList.toggle('dark', s === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', s === 'dark' ? '#101114' : '#faf6f0')
  listeners.forEach((l) => l())
}

/** Cambia el modo y lo guarda (con cuenta, también en tus otros dispositivos). */
export function setScheme(s: Scheme) {
  apply(s)
  writePref(KEY, s)
}

// Modo elegido en otro dispositivo de la misma cuenta.
window.addEventListener(PREFS_REMOTE_EVENT, () => apply(localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'))

export const useScheme = () =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, current)
