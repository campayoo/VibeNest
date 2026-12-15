import { BedDouble } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { BED_PLACES, bedPlan, type BedType } from '../../lib/reflection'
import type { Profile, TripMode } from '../../lib/rooms'
import { Avatar, GlassCard } from '../ui'

const ICON: Record<BedType, string> = { bed: '🛏️', single: '🛌', bunk: '🪜' }

/** Quién duerme dónde (mismas camas que la habitación 3D), por orden de llegada; huecos libres si falta gente por unirse. */
export default function BedsPanel({ members, travelers, mode }: { members: Profile[]; travelers: number; mode: TripMode }) {
  const { t } = useI18n()
  const slots = Math.max(travelers, members.length)
  const plan = bedPlan(slots, mode)
  // Primera plaza de cada cama = suma de plazas de las anteriores.
  const first = plan.map((_, i) => plan.slice(0, i).reduce((n, b) => n + BED_PLACES[b], 0))
  const beds = plan.map((type, i) => ({ type, places: Array.from({ length: BED_PLACES[type] }, (_, j) => members[first[i] + j]) }))
  return (
    <GlassCard className="p-5">
      <p className="mb-3 flex items-center gap-2 font-semibold text-white"><BedDouble className="h-4 w-4 text-nest-300" /> {t('beds')}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {beds.map(({ type, places }, i) => (
          <li key={i} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
            <span className="text-slate-400">{ICON[type]} {t(`bed_${type}`)} {i + 1}</span>
            <span className="flex items-center gap-2">
              {places.map((m, j) => m
                ? <span key={m.id} className="flex items-center gap-1.5 text-white"><Avatar {...m} size={22} />{m.name}</span>
                : <span key={j} className="text-xs text-slate-500 italic">{t('free')}</span>)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">{t('sleepNote')}</p>
    </GlassCard>
  )
}
