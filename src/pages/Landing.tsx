import { Armchair, Backpack, Map, PiggyBank, Sparkles } from 'lucide-react'
import AccessPanel from '../components/AccessPanel'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import { GlassCard } from '../components/ui'
import { useI18n, type TKey } from '../lib/i18n'
import type { Invite } from '../lib/rooms'

const FEATURES: ReadonlyArray<{ icon: typeof Armchair; title: TKey; text: TKey }> = [
  { icon: Armchair, title: 'f1t', text: 'f1d' },
  { icon: PiggyBank, title: 'f2t', text: 'f2d' },
  { icon: Map, title: 'f3t', text: 'f3d' },
  { icon: Backpack, title: 'f4t', text: 'f4d' },
]

/** Pantalla de inicio: propuesta de valor, acceso a salas y vista previa 3D. */
export default function Landing({ invite }: { invite?: Invite | null }) {
  const { t } = useI18n()
  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto grid max-w-6xl gap-10 px-6 pb-16 lg:grid-cols-2">
        <section className="space-y-8">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-nest-500/15 px-3 py-1 text-sm text-nest-300">
              <Sparkles className="h-4 w-4" /> {t('tagline')}
            </p>
            <h1 className="text-4xl leading-tight font-bold text-white sm:text-5xl">
              {t('heroA')}
              <br />
              <span className="bg-gradient-to-r from-nest-300 to-emerald-300 bg-clip-text text-transparent">{t('heroB')}</span>
            </h1>
            <p className="mt-5 max-w-lg text-slate-300">{t('heroText')}</p>
          </div>
          <AccessPanel invite={invite} />
        </section>

        <section className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <ScenePanel className="aspect-square w-full" />
          <ul className="grid grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <GlassCard key={title} className="p-4">
                <Icon className="mb-2 h-5 w-5 text-nest-300" />
                <p className="font-medium text-white">{t(title)}</p>
                <p className="text-sm text-slate-400">{t(text)}</p>
              </GlassCard>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}
