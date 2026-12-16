import type { ReactNode } from 'react'
import { Compass, Globe2, Luggage, UserRound } from 'lucide-react'
import { cx } from '../lib/cx'
import { useI18n, type TKey } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'
import { useHashRoute } from '../lib/useHashRoute'
import { PROFILE_HREF, WORLD_HREF, isProfileRoute, isWorldRoute, useProfile } from '../lib/useProfile'
import BottomBar from './BottomBar'
import { Avatar } from './ui'

/** Zona de la app en la que estás según la ruta (las guías son páginas aparte y nunca están activas aquí). */
type Zone = 'guides' | 'trips' | 'world' | 'profile'
const zoneOf = (hash: string): Zone => (isProfileRoute(hash) ? 'profile' : isWorldRoute(hash) ? 'world' : 'trips')

/**
 * Cabecera común a toda la app (y copiada tal cual en las guías estáticas):
 * logo · Guías / Viajes / Mi mundo · tu avatar. El avatar está siempre arriba a la derecha, en todas
 * las pantallas y tamaños, y lleva a tu perfil (cuenta, idioma y tema).
 * En el móvil las zonas bajan a la barra inferior; dentro de un viaje (`tripNav`) esa barra es la del viaje.
 */
export default function AppHeader({ children, tripNav = false, plain = false }: {
  children?: ReactNode
  tripNav?: boolean
  /** Portada de presentación: ninguna zona aparece marcada (aún no estás «en» Viajes). */
  plain?: boolean
}) {
  const { t, lang } = useI18n()
  const route = zoneOf(useHashRoute())
  const zone: Zone | null = plain ? null : route
  const me = useProfile()
  const zones: ReadonlyArray<{ key: Zone; href: string; label: TKey; icon: typeof Compass }> = [
    { key: 'guides', href: staticHref(lang, 'guides'), label: 'guidesZone', icon: Compass },
    { key: 'trips', href: '#/', label: 'tripsZone', icon: Luggage },
    { key: 'world', href: WORLD_HREF, label: 'myWorld', icon: Globe2 },
  ]
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
      <a href="#/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8 shrink-0" />
        <span>VibeNest</span>
      </a>
      <nav aria-label="VibeNest" className="hidden rounded-xl bg-inset p-1 lg:flex">
        {zones.map(({ key, href, label, icon: Icon }) => (
          <a key={key} href={href} aria-current={zone === key ? 'page' : undefined}
            className={cx('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition',
              zone === key ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink')}>
            <Icon className="h-4 w-4" /> {t(label)}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        {children}
        <a href={PROFILE_HREF} aria-label={t('profile')} title={t('profile')} aria-current={zone === 'profile' ? 'page' : undefined}
          className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full bg-inset text-ink-2 ring-2 ring-offset-2 ring-offset-page transition hover:text-ink',
            zone === 'profile' ? 'ring-accent' : 'ring-transparent')}>
          {me ? <Avatar {...me} size={36} /> : <UserRound className="h-5 w-5" />}
        </a>
      </div>
      {!tripNav && (
        <BottomBar label="VibeNest" items={zones.map(({ key, href, label, icon }) => ({ key, label: t(label), icon, href, active: zone === key }))} />
      )}
    </header>
  )
}
