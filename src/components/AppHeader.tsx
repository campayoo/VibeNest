import type { ReactNode } from 'react'
import { Compass, Luggage, Moon, Sun, UserRound } from 'lucide-react'
import { setScheme, useScheme } from '../lib/colorScheme'
import { cx } from '../lib/cx'
import { useI18n, type TKey } from '../lib/i18n'
import { useHashRoute } from '../lib/useHashRoute'
import { PROFILE_HREF, isProfileRoute, useProfile } from '../lib/useProfile'
import BottomBar from './BottomBar'
import { Avatar } from './ui'

/** Zonas principales: guías (páginas públicas, fuera de la app) y tus viajes. El perfil va aparte, arriba a la derecha. */
const ZONES: ReadonlyArray<{ href: string; label: TKey; icon: typeof Compass }> = [
  { href: `${import.meta.env.BASE_URL}guias/`, label: 'guidesZone', icon: Compass },
  { href: '#/', label: 'tripsZone', icon: Luggage },
]

/**
 * Cabecera común: logo, zonas, contenido contextual opcional, modo claro/oscuro, idioma y tu perfil
 * (avatar arriba a la derecha, como en cualquier app). En el móvil las zonas y el perfil van en la barra
 * inferior común; dentro de un viaje (`tripNav`) esa barra es la del viaje y el avatar se queda arriba.
 */
export default function AppHeader({ children, tripNav = false }: { children?: ReactNode; tripNav?: boolean }) {
  const { lang, setLang, t } = useI18n()
  const hash = useHashRoute()
  const mine = isProfileRoute(hash)
  const me = useProfile()
  const scheme = useScheme()
  const avatar = (size: number) => me ? <Avatar {...me} size={size} /> : <UserRound className="h-5 w-5" />
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-6">
      <a href="#/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8 shrink-0" />
        <span>VibeNest</span>
      </a>
      <nav className="hidden rounded-xl bg-inset p-1 lg:flex">
        {ZONES.map(({ href, label, icon: Icon }) => {
          const active = href === '#/' && !mine
          return (
            <a key={href} href={href} aria-current={active ? 'page' : undefined}
              className={cx('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition',
                active ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink')}>
              <Icon className="h-4 w-4" /> {t(label)}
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
        <a href={PROFILE_HREF} aria-label={t('profile')} title={t('profile')} aria-current={mine ? 'page' : undefined}
          className={cx('h-9 w-9 shrink-0 place-items-center rounded-full bg-inset text-ink-2 ring-2 transition hover:text-ink',
            mine ? 'ring-accent' : 'ring-transparent', tripNav ? 'grid' : 'hidden lg:grid')}>
          {avatar(36)}
        </a>
      </div>
      {!tripNav && (
        <BottomBar label="VibeNest" items={[
          ...ZONES.map(({ href, label, icon }) => ({ key: href, label: t(label), icon, href, active: href === '#/' && !mine })),
          { key: 'me', label: t('profile'), icon: UserRound, href: PROFILE_HREF, active: mine, media: me ? avatar(26) : undefined },
        ]} />
      )}
    </header>
  )
}
