import type { ReactNode } from 'react'
import { Compass, Globe2, Luggage, Moon, Sun } from 'lucide-react'
import { setScheme, useScheme } from '../lib/colorScheme'
import { cx } from '../lib/cx'
import { useI18n, type TKey } from '../lib/i18n'
import { useHashRoute } from '../lib/useHashRoute'

/** Zonas principales: guías (páginas públicas, fuera de la app), tus viajes (grupos) y tu zona personal. */
const ZONES: ReadonlyArray<{ href: string; label: TKey; icon: typeof Globe2 }> = [
  { href: `${import.meta.env.BASE_URL}guias/`, label: 'guidesZone', icon: Compass },
  { href: '#/', label: 'tripsZone', icon: Luggage },
  { href: '#/yo', label: 'myWorld', icon: Globe2 },
]

/** Cabecera común: logo, zonas (Viajes / Mi mundo), contenido contextual opcional, modo claro/oscuro e idioma. */
export default function AppHeader({ children }: { children?: ReactNode }) {
  const { lang, setLang, t } = useI18n()
  const hash = useHashRoute()
  const mine = hash.startsWith('#/yo')
  const scheme = useScheme()
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-6">
      <a href="#/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8 shrink-0" />
        <span className="hidden sm:inline">VibeNest</span>
      </a>
      <nav className="flex rounded-xl bg-inset p-1">
        {ZONES.map(({ href, label, icon: Icon }) => {
          const active = href === '#/yo' ? mine : href === '#/' && !mine
          return (
            <a key={href} href={href} aria-current={active ? 'page' : undefined}
              className={cx('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition',
                active ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink')}>
              <Icon className="hidden h-4 w-4 sm:block" /> {t(label)}
            </a>
          )
        })}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        {children}
        <button type="button" onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')}
          aria-label={t(scheme === 'dark' ? 'lightMode' : 'darkMode')} title={t(scheme === 'dark' ? 'lightMode' : 'darkMode')}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-inset text-ink-2 transition hover:text-ink">
          {scheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button type="button" onClick={() => setLang(lang === 'es' ? 'en' : 'es')} aria-label={t('switchLang')} title={t('switchLang')}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-inset text-xs font-semibold text-ink-2 transition hover:text-ink">
          {lang === 'es' ? 'EN' : 'ES'}
        </button>
      </div>
    </header>
  )
}
