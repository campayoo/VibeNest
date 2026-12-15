import { ArrowLeft, House, Luggage, NotebookPen, Wallet, type LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import BottomBar from '../BottomBar'

/** Secciones del viaje. La casa decorable, el álbum, los ajustes y las fechas cuelgan de «Casa». */
export type Section = 'summary' | 'plan' | 'money' | 'pack' | 'home' | 'settings' | 'dates' | 'album'
type TabSection = 'summary' | 'plan' | 'money' | 'pack'
const SECTIONS: Array<[TabSection, LucideIcon]> = [
  ['summary', House], ['plan', NotebookPen], ['money', Wallet], ['pack', Luggage],
]
const tabOf = (s: Section): TabSection => (s === 'plan' || s === 'money' || s === 'pack' ? s : 'summary')

/**
 * Navegación del viaje en el móvil: la barra inferior común con «← Viajes» en el primer hueco
 * (la misma salida que en toda la app) y las cuatro secciones. Se ve en todas las pantallas del viaje.
 */
export default function TripNav({ value, onChange }: { value: Section; onChange: (s: Section) => void }) {
  const { t } = useI18n()
  const current = tabOf(value)
  return (
    <BottomBar label={t('tripsZone')} items={[
      { key: 'out', label: t('tripsZone'), icon: ArrowLeft, href: '#/' },
      ...SECTIONS.map(([s, icon]) => ({ key: s, label: t(`nav_${s}`), icon, active: s === current, onClick: () => onChange(s) })),
    ]} />
  )
}

/** Las mismas secciones en columna, para el ordenador. */
export function TripSideNav({ value, onChange }: { value: Section; onChange: (s: Section) => void }) {
  const { t } = useI18n()
  const current = tabOf(value)
  return (
    <nav aria-label="VibeNest" className="sticky top-4 hidden h-max space-y-1 lg:block">
      {SECTIONS.map(([s, Icon]) => {
        const active = s === current
        return (
          <button key={s} type="button" onClick={() => onChange(s)} aria-current={active ? 'page' : undefined}
            className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
              active ? 'bg-ink/10 text-ink' : 'text-ink-3 hover:text-ink')}>
            <Icon className={cx('h-5 w-5', active && 'text-accent')} />
            {t(`nav_${s}`)}
          </button>
        )
      })}
    </nav>
  )
}
