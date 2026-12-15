import { useState } from 'react'
import { Box, CalendarDays, Compass, Map, PiggyBank, Users } from 'lucide-react'
import AccessPanel from '../components/AccessPanel'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import { GlassCard } from '../components/ui'
import { cx } from '../lib/cx'
import { DESTINATIONS } from '../data/destinations'
import { useI18n, type TKey } from '../lib/i18n'

const FEATURES: ReadonlyArray<{ icon: typeof Map; title: TKey; text: TKey }> = [
  { icon: Map, title: 'f1t', text: 'f1d' },
  { icon: PiggyBank, title: 'f2t', text: 'f2d' },
  { icon: CalendarDays, title: 'f3t', text: 'f3d' },
  { icon: Box, title: 'f4t', text: 'f4d' },
]

/** Destinos de muestra para enseñar que cada país tiene su propia habitación. */
const SHOWCASE = ['kyoto', 'marrakech', 'santorini', 'stockholm', 'bali', 'innsbruck', 'nyc', 'london']
  .map((id) => DESTINATIONS.find((d) => d.id === id)!)

/** Pantalla de inicio: propuesta de valor, acceso a viajes y vista previa del campamento 3D. */
export default function Landing({ invite }: { invite?: string | null }) {
  const { t } = useI18n()
  const [place, setPlace] = useState(SHOWCASE[0])
  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto grid max-w-6xl gap-10 px-6 pb-16 lg:grid-cols-2">
        <section className="space-y-8">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-nest-500/10 px-3 py-1 text-sm font-medium text-accent">
              <Users className="h-4 w-4" /> {t('tagline')}
            </p>
            <h1 className="text-5xl leading-[1.05] font-semibold text-ink sm:text-6xl">
              {t('heroA')}
              <br />
              <span className="text-nest-500 italic">{t('heroB')}</span>
            </h1>
            <p className="mt-5 max-w-lg text-ink-2">{t('heroText')}</p>
          </div>
          <AccessPanel invite={invite} />
          {!invite && (
            <a href={`${import.meta.env.BASE_URL}guias/`} className="glass flex items-center gap-3 rounded-2xl p-4 transition hover:shadow-md">
              <Compass className="h-6 w-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{t('guidesCta')}</span>
                <span className="flex flex-wrap gap-x-2 text-sm text-ink-3">
                  {SHOWCASE.slice(0, 4).map((d) => <span key={d.id}>{d.flag} {d.city}</span>)}
                </span>
              </span>
            </a>
          )}
        </section>

        <section className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="relative">
            <ScenePanel className="aspect-square w-full" place={place} />
            <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-1.5">
              {SHOWCASE.map((d) => (
                <button key={d.id} type="button" onClick={() => setPlace(d)} aria-pressed={place === d} title={d.city}
                  className={cx('rounded-full px-2.5 py-1 text-xs text-white ring-1 backdrop-blur transition',
                    place === d ? 'bg-slate-950/80 ring-white/50' : 'bg-slate-950/45 ring-white/10 hover:bg-slate-950/65')}>
                  {d.flag} <span className={place === d ? '' : 'hidden sm:inline'}>{d.city}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-center text-xs text-ink-3">{t('roomPerCountry')}</p>
          <ul className="grid grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <GlassCard key={title} className="p-4">
                <Icon className="mb-2 h-5 w-5 text-accent" />
                <p className="font-medium text-ink">{t(title)}</p>
                <p className="text-sm text-ink-3">{t(text)}</p>
              </GlassCard>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}
