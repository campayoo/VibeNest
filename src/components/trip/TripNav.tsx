import { House, Luggage, NotebookPen, Wallet, type LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'

/** Secciones del viaje. La casa 3D y los ajustes se abren desde el resumen y cuelgan de él. */
export type Section = 'summary' | 'plan' | 'money' | 'pack' | 'home' | 'settings' | 'dates' | 'album'
type TabSection = Exclude<Section, 'home' | 'settings' | 'dates' | 'album'>
const SECTIONS: Array<[TabSection, LucideIcon]> = [
  ['summary', House], ['plan', NotebookPen], ['money', Wallet], ['pack', Luggage],
]

/**
 * Navegación del viaje: barra inferior fija tipo app en móvil y columna lateral en ordenador.
 * Se pinta dos veces (cada una visible solo en su tamaño) para no depender de JS al cambiar de tamaño.
 */
export default function TripNav({ value, onChange }: { value: Section; onChange: (s: Section) => void }) {
  const { t } = useI18n()
  const current: TabSection = value === 'home' || value === 'settings' || value === 'dates' || value === 'album' ? 'summary' : value
  const item = (s: TabSection, Icon: LucideIcon, layout: 'bar' | 'side') => {
    const active = s === current
    return (
      <button key={s} type="button" onClick={() => onChange(s)} aria-current={active ? 'page' : undefined}
        className={cx('flex items-center transition',
          layout === 'bar'
            ? 'flex-1 flex-col gap-0.5 py-2 text-[11px]'
            : 'w-full gap-3 rounded-xl px-3 py-2.5 text-sm',
          active ? 'text-ink' : 'text-ink-3 hover:text-ink',
          layout === 'side' && active && 'bg-ink/10')}>
        <span className={cx('grid place-items-center rounded-full transition', layout === 'bar' && 'h-8 w-12', layout === 'bar' && active && 'bg-nest-500/30')}>
          <Icon className={cx('h-5 w-5', active && 'text-accent')} />
        </span>
        {t(`nav_${s}`)}
      </button>
    )
  }
  return (
    <>
      <nav aria-label="VibeNest" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface/95 backdrop-blur-lg pb-[env(safe-area-inset-bottom)] lg:hidden">
        {SECTIONS.map(([s, Icon]) => item(s, Icon, 'bar'))}
      </nav>
      <nav aria-label="VibeNest" className="sticky top-4 hidden h-max space-y-1 lg:block">
        {SECTIONS.map(([s, Icon]) => item(s, Icon, 'side'))}
      </nav>
    </>
  )
}
