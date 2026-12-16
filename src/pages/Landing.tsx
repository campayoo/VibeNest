import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import AccessPanel from '../components/AccessPanel'
import AppFooter from '../components/AppFooter'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import { BoardPreview, DatesPreview, SecretPreview } from '../components/landing/FeaturePreviews'
import { cx } from '../lib/cx'
import { cityName, DESTINATIONS } from '../data/destinations'
import { useI18n, type TKey } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'
import { useTitle } from '../lib/useTitle'

/**
 * Lo propio de VibeNest (no lo que tiene cualquier app de viajes), enseñado tal cual se ve en la app.
 * La casa por país no está aquí porque ya la protagoniza la cabecera.
 */
const UNIQUE: ReadonlyArray<{ Preview: () => React.JSX.Element; title: TKey; text: TKey }> = [
  { Preview: SecretPreview, title: 'f2t', text: 'f2d' },
  { Preview: DatesPreview, title: 'f3t', text: 'f3d' },
  { Preview: BoardPreview, title: 'f4t', text: 'f4d' },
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
      <AppHeader plain />
      <main className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 pb-16 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
          <section className="flex flex-col gap-6">
            {/* Con invitación, lo primero es a qué viaje te invitan y entrar; la promesa va debajo. */}
            <div className={cx('max-w-md', invite ? 'order-first' : 'order-last')}><AccessPanel invite={invite} /></div>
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
          <h2 className="mb-5 text-3xl font-semibold text-ink">{t('onlyHere')}</h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-3">
            {UNIQUE.map(({ Preview, title, text }) => (
              <li key={title}>
                <div className="h-44 overflow-hidden rounded-2xl bg-inset" aria-hidden><Preview /></div>
                <p className="mt-4 font-semibold text-ink">{t(title)}</p>
                <p className="mt-1 text-sm text-ink-3">{t(text)}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Cómo funciona: tres pasos en línea, sin tarjetas, separados por una raya como en una revista. */}
        <section className="border-t border-line pt-8">
          <h2 className="mb-6 text-3xl font-semibold text-ink">{t('howTitle')}</h2>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {HOW.map(([title, text], i) => (
              <li key={title}>
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <span className="mt-1 block font-semibold text-ink">{t(title)}</span>
                <span className="mt-1 block text-sm text-ink-3">{t(text)}</span>
              </li>
            ))}
          </ol>
        </section>

        <a href={staticHref(lang, 'guides')} className="group flex items-center justify-between gap-4 border-t border-line pt-6">
          <span className="min-w-0">
            <span className="block font-display text-2xl font-semibold text-ink">{t('guidesCta')}</span>
            <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-ink-3">
              {SHOWCASE.slice(0, 4).map((d) => <span key={d.id}>{d.flag} {cityName(d, lang)}</span>)}
            </span>
          </span>
          <ArrowUpRight className="h-6 w-6 shrink-0 text-accent transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </main>
      <AppFooter />
    </>
  )
}
