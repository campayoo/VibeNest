import { Box, CalendarDays, Map, PiggyBank, Users } from 'lucide-react'
import AccessPanel from '../components/AccessPanel'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import { GlassCard } from '../components/ui'
import { useI18n, type TKey } from '../lib/i18n'

const FEATURES: ReadonlyArray<{ icon: typeof Map; title: TKey; text: TKey }> = [
  { icon: Map, title: 'f1t', text: 'f1d' },
  { icon: PiggyBank, title: 'f2t', text: 'f2d' },
  { icon: CalendarDays, title: 'f3t', text: 'f3d' },
  { icon: Box, title: 'f4t', text: 'f4d' },
]

/** Pantalla de inicio: propuesta de valor, acceso a viajes y vista previa del campamento 3D. */
export default function Landing({ invite }: { invite?: string | null }) {
  const { t } = useI18n()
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
        </section>

        <section className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <ScenePanel className="aspect-square w-full" />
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
