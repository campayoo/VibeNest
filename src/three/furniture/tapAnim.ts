/**
 * Animaciones al tocar un objeto de la casa (abrir la maleta, la moneda en la hucha…).
 * El mueble recibe `tap`: el segundo del reloj de la escena en que se tocó. Cada pieza calcula su
 * progreso 0→1 en cada fotograma y mueve sus partes; sin tocar (o al terminar) se queda en reposo.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/** Cuánto se espera antes de abrir la sección, para que la animación se vea (ms). Ver Furniture.tsx. */
export const TAP_DELAY = 650

/**
 * Llama a `apply(k)` con el progreso (0 = recién tocado, 1 = acabado) mientras dura la animación,
 * y una última vez con 1 para dejar el objeto en reposo.
 */
export function useTapAnim(tap: number | undefined, seconds: number, apply: (k: number) => void) {
  const done = useRef<number | undefined>(undefined)
  useFrame(({ clock }) => {
    if (tap === undefined || done.current === tap) return
    const k = Math.min((clock.elapsedTime - tap) / seconds, 1)
    apply(k)
    if (k === 1) done.current = tap
  })
}

/** Curvas de apoyo: subir y bajar (0→1→0) y rebote de llegada. */
export const hump = (k: number) => Math.sin(Math.min(Math.max(k, 0), 1) * Math.PI)
export const clamp01 = (k: number) => Math.min(Math.max(k, 0), 1)
export const easeOutBack = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2
