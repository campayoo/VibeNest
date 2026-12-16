import { lazy, useEffect, useMemo } from 'react'
import { CalendarDays, Flag, Globe2, Plane } from 'lucide-react'
import AppFooter from '../components/AppFooter'
import AppHeader from '../components/AppHeader'
import Panel3D from '../components/Panel3D'
import Stamps from '../components/world/Stamps'
import VisitForm from '../components/world/VisitForm'
import { useI18n, type TKey } from '../lib/i18n'
import { loadRecent } from '../lib/rooms'
import { useProfile } from '../lib/useProfile'
import { useTitle } from '../lib/useTitle'
import { citiesOf, countryRow, syncVisits, useVisits, worldStats } from '../lib/world'
import { useSession } from '../sync/auth'

/** Dorado para el halo de tus países (igual que la ruta en el globo del viaje): contrasta con el azul del mar. */
const VISITED = '#fbbf24'

const WorldGlobe = lazy(() => import('../three/globe/WorldGlobe'))

/**
 * Mi mundo: tus cifras viajeras, los países donde has estado pintados con su bandera en el globo y sellados en tu
 * pasaporte. Es una de las tres zonas de la app (Guías · Viajes · Mi mundo).
 */
export default function World() {
  const { t, lang } = useI18n()
  useTitle(t('myWorld'))
  const me = useProfile()
  const visits = useVisits()
  const session = useSession()
  const color = me?.color ?? '#a78bfa'

  // Al iniciar sesión (o abrir la página ya con sesión) se fusionan las visitas locales con las de la cuenta.
  useEffect(() => {
    if (session) void syncVisits()
  }, [session])

  const stats = worldStats(visits)
  const key = [...new Set(visits.map((v) => v.country))].sort().join(',')
  // Misma referencia mientras no cambien los países, así la textura del globo no se regenera.
  const countries = useMemo(() => (key ? key.split(',') : []).map((c) => [c, countryRow(c)?.[1]] as const).filter((x): x is readonly [string, string] => !!x[1]), [key])
  // Puntos del globo: solo las ciudades con coordenadas (las escritas a mano no sabemos dónde caen).
  const cities = useMemo(() => citiesOf(visits).filter((c) => c.lat !== undefined).map((c) => ({ lat: c.lat!, lon: c.lon! })), [visits])

  const KPIS: ReadonlyArray<{ icon: typeof Flag; value: string; label: TKey }> = [
    { icon: Plane, value: String(Math.max(stats.trips, loadRecent().length)), label: 'tripsWord' },
    { icon: Flag, value: String(stats.countries), label: 'countries' },
    { icon: Globe2, value: `${stats.percent.toLocaleString(lang)} %`, label: 'ofWorld' },
    { icon: CalendarDays, value: stats.days ? String(stats.days) : '—', label: 'daysAway' },
  ]

  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pb-16 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{t('myWorld')}</h1>
            <p className="mt-1 text-ink-3">{t('myWorldText')}</p>
          </div>
          <ul className="grid grid-cols-4 gap-2 sm:w-[26rem] sm:shrink-0">
            {KPIS.map(({ icon: Icon, value, label }) => (
              <li key={label} className="rounded-2xl bg-inset px-1 py-2.5 text-center">
                <Icon className="mx-auto mb-1 h-4 w-4" style={{ color }} />
                <p className="text-xl font-bold text-ink">{value}</p>
                <p className="truncate text-[11px] text-ink-3">{t(label)}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* El globo con tus países y, al lado, marcar dónde has estado y el pasaporte. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
          <figure className="lg:sticky lg:top-6 lg:self-start">
            <Panel3D className="dark aspect-square w-full bg-[radial-gradient(circle_at_50%_45%,#16213f_0%,#070b18_70%)]!">
              <WorldGlobe countries={countries} cities={cities} color={VISITED} focus={countryRow(visits[visits.length - 1]?.country ?? '')?.[1]} />
            </Panel3D>
            {/* Créditos que piden las licencias: foto de la Tierra (NASA, dominio público) y ciudades (GeoNames, CC BY 4.0). */}
            <figcaption className="mt-1.5 text-right text-[11px] text-ink-4">
              {t('earthCredit')} NASA Blue Marble · {t('citiesCredit')} <a href="https://www.geonames.org/" target="_blank" rel="noopener" className="underline">GeoNames</a> (CC BY 4.0)
            </figcaption>
          </figure>
          <section className="flex flex-col gap-4">
            <VisitForm />
            <div>
              <h2 className="mb-3 text-lg font-semibold text-ink">{t('passport')}</h2>
              <Stamps visits={visits} color={color} />
            </div>
          </section>
        </div>
      </main>
      <AppFooter />
    </>
  )
}
