/**
 * Modo claro (por defecto) u oscuro. Se guarda en el dispositivo y se aplica con la clase `.dark` en <html>
 * (index.html lo aplica antes de pintar para que no haya parpadeo).
 */
import { useSyncExternalStore } from 'react'

export type Scheme = 'light' | 'dark'
const KEY = 'vn.scheme'
const listeners = new Set<() => void>()

const current = (): Scheme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

export function setScheme(s: Scheme) {
  document.documentElement.classList.toggle('dark', s === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', s === 'dark' ? '#101114' : '#faf6f0')
  localStorage.setItem(KEY, s)
  listeners.forEach((l) => l())
}

export const useScheme = () =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, current)
