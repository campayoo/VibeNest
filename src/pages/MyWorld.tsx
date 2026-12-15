import { lazy, useEffect, useMemo } from 'react'
import { CalendarDays, Flag, Globe2, Plane } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import Panel3D from '../components/Panel3D'
import { GlassCard } from '../components/ui'
import AccountCard from '../components/world/AccountCard'
import Stamps from '../components/world/Stamps'
import VisitForm from '../components/world/VisitForm'
import { useI18n, type TKey } from '../lib/i18n'
import { loadProfile } from '../lib/rooms'
import { countryRow, syncVisits, useVisits, worldStats } from '../lib/world'
import { useSession } from '../sync/auth'

/** Dorado para «tus sitios» (igual que la ruta en el globo del viaje): contrasta con la trama violeta del planeta. */
const VISITED = '#fbbf24'

const WorldGlobe = lazy(() => import('../three/globe/WorldGlobe'))

/**
 * «Mi mundo»: zona personal. Marca los países donde has estado (con fechas y notas),
 * míralos iluminados en el globo y en tu pasaporte de sellos. Con cuenta se sincroniza entre dispositivos.
 */
export default function MyWorld() {
  const { t, lang } = useI18n()
  const visits = useVisits()
  const session = useSession()
  const color = loadProfile()?.color ?? '#a78bfa'

  // Al iniciar sesión (o abrir la página ya con sesión) se fusionan las visitas locales con las de la cuenta.
  useEffect(() => {
    if (session) void syncVisits()
  }, [session])

  const stats = worldStats(visits)
  const key = [...new Set(visits.map((v) => v.country))].sort().join(',')
  // Misma referencia mientras no cambien los países, así la textura del globo no se regenera.
  const ids = useMemo(() => (key ? key.split(',') : []).map((c) => countryRow(c)?.[1]).filter((x): x is string => !!x), [key])

  const KPIS: ReadonlyArray<{ icon: typeof Flag; value: string; label: TKey }> = [
    { icon: Flag, value: String(stats.countries), label: 'countries' },
    { icon: Globe2, value: `${stats.percent.toLocaleString(lang)} %`, label: 'ofWorld' },
    { icon: Plane, value: String(stats.trips), label: 'tripsWord' },
    { icon: CalendarDays, value: String(stats.days), label: 'daysAway' },
  ]

  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto grid max-w-6xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div>
            <h1 className="text-3xl font-bold text-ink sm:text-4xl">{t('myWorld')}</h1>
            <p className="mt-1 text-ink-3">{t('myWorldText')}</p>
          </div>
          <Panel3D className="dark aspect-square w-full bg-[#0d1024]!">
            <WorldGlobe ids={ids} color={VISITED} />
          </Panel3D>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {KPIS.map(({ icon: Icon, value, label }) => (
              <GlassCard key={label} className="p-3 text-center">
                <Icon className="mx-auto mb-1 h-4 w-4" style={{ color }} />
                <p className="text-2xl font-bold text-ink">{value}</p>
                <p className="text-xs text-ink-3">{t(label)}</p>
              </GlassCard>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-4">
          {/* En móvil la cuenta va al final: lo primero es marcar países. */}
          <div className="order-last lg:order-first"><AccountCard /></div>
          <VisitForm />
          <div>
            <h2 className="mb-3 text-lg font-semibold text-ink">{t('passport')}</h2>
            <Stamps visits={visits} color={color} />
          </div>
        </section>
      </main>
    </>
  )
}
