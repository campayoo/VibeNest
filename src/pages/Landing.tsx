import { useState } from 'react'
import { CalendarHeart, Compass, Home as HomeIcon, Lock, Pin, Users } from 'lucide-react'
import AccessPanel from '../components/AccessPanel'
import AppFooter from '../components/AppFooter'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import { GlassCard } from '../components/ui'
import { cx } from '../lib/cx'
import { cityName, DESTINATIONS } from '../data/destinations'
import { useI18n, type TKey } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'
import { useTitle } from '../lib/useTitle'

/** Lo propio de VibeNest (no lo que tiene cualquier app de viajes): es lo que tiene que verse nada más entrar. */
const UNIQUE: ReadonlyArray<{ icon: typeof HomeIcon; title: TKey; text: TKey }> = [
  { icon: HomeIcon, title: 'f1t', text: 'f1d' },
  { icon: Lock, title: 'f2t', text: 'f2d' },
  { icon: CalendarHeart, title: 'f3t', text: 'f3d' },
  { icon: Pin, title: 'f4t', text: 'f4d' },
]
const HOW: ReadonlyArray<[TKey, TKey]> = [['how1t', 'how1d'], ['how2t', 'how2d'], ['how3t', 'how3d']]

/** Destinos de muestra para enseñar que cada país tiene su propia casa. */
const SHOWCASE = ['kyoto', 'marrakech', 'santorini', 'stockholm', 'bali', 'innsbruck', 'nyc', 'london']
  .map((id) => DESTINATIONS.find((d) => d.id === id)!)

/**
 * Portada para quien llega por primera vez (o por una invitación): la promesa, empezar en un toque,
 * la casa del país que se puede probar, lo que solo tiene VibeNest, cómo funciona y las guías.
 */
export default function Landing({ invite }: { invite?: string | null }) {
  const { t, lang } = useI18n()
  useTitle()
  const [place, setPlace] = useState(SHOWCASE[0])
  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 pb-16 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
          <section className="flex flex-col gap-6">
            {/* Con invitación, lo primero es a qué viaje te invitan y entrar; la promesa va debajo. */}
            <div className={cx('max-w-md', invite ? 'order-first' : 'order-last')}><AccessPanel invite={invite} /></div>
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-nest-500/8 px-3 py-1 text-sm font-medium text-accent">
              <Users className="h-4 w-4" /> {t('tagline')}
            </p>
            <h1 className="text-5xl leading-[1.05] font-semibold text-ink sm:text-6xl">
              {t('heroA')}
              <br />
              <span className="text-nest-500 italic">{t('heroB')}</span>
            </h1>
            <p className="max-w-lg text-lg text-ink-2">{t('heroText')}</p>
          </section>

          {/* La casa del país: se puede girar y cambiar de destino para ver que cada uno es distinto. */}
          <section className="space-y-2">
            <div className="relative">
              <ScenePanel className="aspect-square w-full" place={place} />
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-1.5">
                {SHOWCASE.map((d) => (
                  <button key={d.id} type="button" onClick={() => setPlace(d)} aria-pressed={place === d} title={cityName(d, lang)}
                    className={cx('rounded-full px-2.5 py-1 text-xs text-white ring-1 backdrop-blur transition',
                      place === d ? 'bg-slate-950/80 ring-white/50' : 'bg-slate-950/45 ring-white/10 hover:bg-slate-950/65')}>
                    {d.flag} <span className={place === d ? '' : 'hidden sm:inline'}>{cityName(d, lang)}</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="text-center text-sm text-ink-3">{t('roomPerCountry')}</p>
          </section>
        </div>

        <section>
          <h2 className="mb-4 text-3xl font-semibold text-ink">{t('onlyHere')}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {UNIQUE.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <GlassCard className="h-full p-5">
                  <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-nest-500/10"><Icon className="h-5 w-5 text-accent" /></span>
                  <p className="font-semibold text-ink">{t(title)}</p>
                  <p className="mt-1 text-sm text-ink-3">{t(text)}</p>
                </GlassCard>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-4 text-3xl font-semibold text-ink">{t('howTitle')}</h2>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HOW.map(([title, text], i) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-line p-5">
                <span className="font-display text-4xl leading-none font-semibold text-nest-500">{i + 1}</span>
                <span><span className="block font-semibold text-ink">{t(title)}</span><span className="mt-1 block text-sm text-ink-3">{t(text)}</span></span>
              </li>
            ))}
          </ol>
        </section>

        <a href={staticHref(lang, 'guides')} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:shadow-md">
          <Compass className="h-7 w-7 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{t('guidesCta')}</span>
            <span className="flex flex-wrap gap-x-2 text-sm text-ink-3">
              {SHOWCASE.slice(0, 4).map((d) => <span key={d.id}>{d.flag} {cityName(d, lang)}</span>)}
            </span>
          </span>
        </a>
      </main>
      <AppFooter />
    </>
  )
}
