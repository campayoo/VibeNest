import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Diálogos abiertos, de abajo arriba: Escape y el foco solo afectan al de encima (la story sobre el tablero). */
const stack: HTMLElement[] = []

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Pantalla completa por encima de toda la app (tablero, story, deslizar, foto del álbum).
 * Se monta en <body> para tapar también la barra inferior y se comporta como un diálogo accesible:
 * pone el foco dentro al abrir y lo devuelve al botón que lo abrió, Escape cierra, Tab no se escapa
 * a la página de detrás y la página no hace scroll mientras está abierto.
 */
export default function Dialog({ label, onClose, className, children }: {
  label?: string
  onClose: () => void
  className: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // El cierre más reciente sin volver a montar el efecto (los padres suelen pasar una función nueva en cada render).
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const el = ref.current!
    const opener = document.activeElement as HTMLElement | null
    stack.push(el)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ;(el.querySelector<HTMLElement>(FOCUSABLE) ?? el).focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== el) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close.current()
      } else if (e.key === 'Tab') {
        const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null)
        if (!items.length) return e.preventDefault()
        const [first, last] = [items[0], items[items.length - 1]]
        const wrapTo = e.shiftKey ? (document.activeElement === first ? last : null) : document.activeElement === last ? first : null
        if (wrapTo) {
          e.preventDefault()
          wrapTo.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(el), 1)
      if (!stack.length) document.body.style.overflow = overflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div ref={ref} className={className} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
      {children}
    </div>,
    document.body,
  )
}
