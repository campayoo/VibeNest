import type { ReactNode } from 'react'
import { Globe2, Luggage } from 'lucide-react'
import { cx } from '../lib/cx'
import { useI18n, type Lang, type TKey } from '../lib/i18n'
import { useHashRoute } from '../lib/useHashRoute'
import { Segmented } from './ui'

/** Zonas principales: tus viajes (grupos) y tu zona personal. */
const ZONES: ReadonlyArray<{ href: string; label: TKey; icon: typeof Globe2 }> = [
  { href: '#/', label: 'tripsZone', icon: Luggage },
  { href: '#/yo', label: 'myWorld', icon: Globe2 },
]

const LANGS = [
  { value: 'es', label: 'ES' },
  { value: 'en', label: 'EN' },
] as const satisfies ReadonlyArray<{ value: Lang; label: string }>

/** Cabecera común: logo, zonas (Viajes / Mi mundo), contenido contextual opcional y selector de idioma. */
export default function AppHeader({ children }: { children?: ReactNode }) {
  const { lang, setLang, t } = useI18n()
  const hash = useHashRoute()
  const mine = hash.startsWith('#/yo')
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-6">
      <a href="#/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8 shrink-0" />
        <span className="hidden sm:inline">VibeNest</span>
      </a>
      <nav className="flex rounded-xl bg-slate-950/50 p-1">
        {ZONES.map(({ href, label, icon: Icon }) => {
          const active = href === '#/yo' ? mine : !mine
          return (
            <a key={href} href={href} aria-current={active ? 'page' : undefined}
              className={cx('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition',
                active ? 'bg-white/15 text-white shadow' : 'text-slate-400 hover:text-white')}>
              <Icon className="h-4 w-4" /> {t(label)}
            </a>
          )
        })}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        {children}
        <Segmented value={lang} options={LANGS} onChange={setLang} className="w-20 sm:w-24" />
      </div>
    </header>
  )
}
