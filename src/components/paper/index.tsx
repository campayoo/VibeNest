/**
 * Piezas de papel de viaje: el idioma visual propio de VibeNest fuera del tablero.
 * Cada sección tiene su objeto (billete en la cuenta atrás, etiqueta en la maleta, ticket en los gastos y sello
 * para lo que queda decidido) y todos comparten colores, tipografía y sombras (estilos .paper-* en index.css).
 */
import type { CSSProperties, ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Billete de avión: lo principal a la izquierda y el talón a la derecha, separados por un perforado. */
export function Ticket({ children, stub, stubWidth = '6.5rem', className }: {
  children: ReactNode
  /** Contenido del talón (puerta de embarque, tiempo…). */
  stub?: ReactNode
  stubWidth?: string
  className?: string
}) {
  return (
    <div className={cx('paper-ticket flex items-stretch', className)} style={{ '--stub': stub ? stubWidth : '-2rem' } as CSSProperties}>
      <div className="min-w-0 flex-1 p-5">{children}</div>
      {stub && <div className="paper-perf grid shrink-0 place-items-center px-3 py-4 text-center" style={{ width: stubWidth }}>{stub}</div>}
    </div>
  )
}

/** Etiqueta de maleta: cartón amarillo con agujero; para la cabecera de la maleta de cada uno. */
export function LuggageTag({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('paper-tag py-4 pr-5 pl-12', className)}>{children}</div>
}

/** Ticket de caja con borde dentado: listas de gastos. */
export function Receipt({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('paper-receipt px-4 pt-4 font-mono text-sm', className)}>{children}</div>
}

/** Sello estampado: marca algo que ya está decidido o hecho («Fechas cerradas», «Maleta lista»). */
export function Stamp({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx('paper-stamp px-3 py-1.5 text-center font-display text-sm leading-tight font-semibold', className)}>{children}</span>
}
