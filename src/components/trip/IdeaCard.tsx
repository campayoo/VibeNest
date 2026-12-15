import { Check, MapPin } from 'lucide-react'
import type { Suggestion } from '../../ai'
import { estimate, euros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Trip, type TripMode } from '../../lib/rooms'
import { Button, GlassCard } from '../ui'

interface Props {
  idea: Suggestion
  trip: Trip
  mode: TripMode
  selected: boolean
  onChoose: () => void
}

/** Tarjeta de un destino propuesto con coste estimado por persona y planes destacados. */
export default function IdeaCard({ idea, trip, mode, selected, onChoose }: Props) {
  const { t, lang } = useI18n()
  const cost = estimate(idea, mode, tripDays(trip), 1).perPerson
  return (
    <GlassCard className={cx('flex flex-col p-4 transition', selected && 'ring-2 ring-nest-400')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-white">
            <span className="mr-1.5">{idea.flag}</span>
            {idea.city}
          </p>
          <p className="flex items-center gap-1 text-sm text-slate-400">
            <MapPin className="h-3.5 w-3.5" /> {idea.country}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-semibold text-emerald-300">{euros(cost, lang)}</p>
          <p className="text-[11px] text-slate-400">{t('perPerson')}</p>
        </div>
      </div>
      {idea.why && <p className="mt-2 text-xs text-nest-300">{idea.why}</p>}
      <ul className="mt-3 flex-1 space-y-1.5 text-sm text-slate-300">
        {idea.ideas.map((i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-nest-400" />
            {i}
          </li>
        ))}
      </ul>
      <Button variant={selected ? 'primary' : 'ghost'} onClick={onChoose} className="mt-4 w-full py-2 text-sm">
        {selected && <Check className="h-4 w-4" />}
        {selected ? t('chosen') : t('choose')}
      </Button>
    </GlassCard>
  )
}
