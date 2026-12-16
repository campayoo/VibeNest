import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { LucideIcon } from 'lucide-react'
import { cx } from '../lib/cx'

export interface BarItem {
  key: string
  label: string
  icon: LucideIcon
  /** Sustituye al icono (p. ej. tu avatar en «Perfil»). */
  media?: ReactNode
  active?: boolean
  /** Enlace (zonas de la app y guías) o acción (secciones del viaje). */
  href?: string
  onClick?: () => void
}

/**
 * Barra inferior del móvil: la misma en toda la app (fuera de un viaje, las zonas; dentro, las
 * secciones del viaje con la salida a «Viajes» siempre en el primer hueco). Con aire arriba y abajo y por encima de la
 * barra de inicio del iPhone (safe-area; necesita viewport-fit=cover en index.html). En ordenador no se pinta:
 * allí manda la cabecera y la columna lateral. Las páginas reservan su alto con --navh (index.css).
 */
export default function BottomBar({ items, label }: { items: BarItem[]; label: string }) {
  // En <body>: la cabecera y el <main> crean su propio apilamiento (z-10) y el contenido taparía la barra.
  return createPortal(
    <nav aria-label={label}
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface px-2 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] backdrop-blur-lg lg:hidden">
      {items.map(({ key, label: text, icon: Icon, media, active, href, onClick }) => {
        const cls = cx('flex min-w-0 flex-1 flex-col items-center gap-1 pt-2.5 pb-1.5 text-[11px] transition', active ? 'text-ink' : 'text-ink-3 hover:text-ink')
        const body = (
          <>
            <span className={cx('grid h-8 w-12 place-items-center rounded-full transition', active && 'bg-nest-500/25')}>
              {media ?? <Icon className={cx('h-5 w-5', active && 'text-accent')} />}
            </span>
            <span className="max-w-full truncate px-1">{text}</span>
          </>
        )
        return href
          ? <a key={key} href={href} aria-current={active ? 'page' : undefined} className={cls}>{body}</a>
          : <button key={key} type="button" onClick={onClick} aria-current={active ? 'page' : undefined} className={cls}>{body}</button>
      })}
    </nav>,
    document.body,
  )
}
