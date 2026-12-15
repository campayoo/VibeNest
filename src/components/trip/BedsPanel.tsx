import { BedDouble } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import type { Profile, TripMode } from '../../lib/rooms'
import { Avatar, GlassCard } from '../ui'

/** Quién duerme dónde: dos personas por cama/litera, por orden de llegada; huecos libres si falta gente por unirse. */
export default function BedsPanel({ members, travelers, mode }: { members: Profile[]; travelers: number; mode: TripMode }) {
  const { t } = useI18n()
  const slots = Math.max(travelers, members.length)
  const beds = Array.from({ length: Math.ceil(slots / 2) }, (_, i) => [members[i * 2], members[i * 2 + 1]] as const)
  return (
    <GlassCard className="p-5">
      <p className="mb-3 flex items-center gap-2 font-semibold text-white"><BedDouble className="h-4 w-4 text-nest-300" /> {t('beds')}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {beds.map((pair, i) => (
          <li key={i} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
            <span className="text-slate-400">{mode === 'low' ? '🛏️' : '🛌'} {t('bed')} {i + 1}</span>
            <span className="flex items-center gap-2">
              {pair.map((m, j) => m
                ? <span key={m.id} className="flex items-center gap-1.5 text-white"><Avatar {...m} size={22} />{m.name}</span>
                : slots > i * 2 + j && <span key={j} className="text-xs text-slate-500 italic">{t('free')}</span>)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">{t('sleepNote')}</p>
    </GlassCard>
  )
}
