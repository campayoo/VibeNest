import { CATEGORY_SHARE, estimate, euros, type Category } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Trip, type TripMode } from '../../lib/rooms'
import { GlassCard } from '../ui'

const CATEGORIES: Category[] = ['travel', ...(Object.keys(CATEGORY_SHARE) as Category[])]
const COLORS: Record<Category, string> = {
  travel: 'bg-sky-400', lodging: 'bg-nest-400', food: 'bg-amber-400', local: 'bg-slate-400', leisure: 'bg-emerald-400',
}

/** Pestaña «Presupuesto»: cifras clave y reparto por categorías del destino elegido. */
export default function BudgetPanel({ trip, mode }: { trip: Trip; mode: TripMode }) {
  const { t, lang } = useI18n()
  const dest = trip.destination
  if (!dest) return <p className="py-16 text-center text-sm text-slate-400">{t('pickFirst')}</p>

  const days = tripDays(trip)
  const est = estimate(dest, mode, days, trip.travelers)
  const kpis: Array<[string, string]> = [
    [t('days'), String(days)],
    [t('people'), String(trip.travelers)],
    [t('perPerson'), euros(est.perPerson, lang)],
    [t('total'), euros(est.total, lang)],
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map(([label, value]) => (
          <GlassCard key={label} className="p-4">
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs tracking-wide text-slate-400 uppercase">{label}</p>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="space-y-3 p-5">
        <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
          {CATEGORIES.map((c) => (
            <div key={c} className={COLORS[c]} style={{ width: `${(est.breakdown[c] / est.perPerson) * 100}%` }} />
          ))}
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <li key={c} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-300">
                <span className={`h-2.5 w-2.5 rounded-full ${COLORS[c]}`} /> {t(`c_${c}`)}
              </span>
              <span className="font-medium text-white">{euros(est.breakdown[c], lang)}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">{t('estimateNote')}</p>
      </GlassCard>
    </div>
  )
}
