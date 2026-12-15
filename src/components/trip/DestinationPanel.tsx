import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import type { Suggestion } from '../../ai'
import { euros, parseEuros } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { Button, GlassCard, InlineEdit } from '../ui'

/**
 * Destino personalizable: nombre, país, bandera y gasto diario se editan en el sitio,
 * y los planes se pueden quitar o añadir. Los cambios se sincronizan con el grupo.
 */
export default function DestinationPanel({ trip, onTrip, show }: { trip: Trip; onTrip: (p: Partial<Trip>) => void; show: 'details' | 'plans' }) {
  const { t, lang } = useI18n()
  const [plan, setPlan] = useState('')
  const dest = trip.destination
  if (!dest) return null

  const patch = (p: Partial<Suggestion>) => onTrip({ destination: { ...dest, ...p } })
  const text = (key: 'city' | 'country' | 'flag', max: number) => (v: string) => patch({ [key]: v.slice(0, max) })
  const addPlan = () => {
    if (!plan.trim()) return
    patch({ ideas: [...dest.ideas, plan.trim().slice(0, 120)] })
    setPlan('')
  }

  return (
    <GlassCard className="space-y-4 p-5">
      {show === 'details' ? (
      <div>
        <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('destDetails')}</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <dt className="text-slate-400">{t('city')}</dt>
          <dd><InlineEdit label={t('city')} value={dest.city} onCommit={text('city', 60)} className="text-white" /></dd>
          <dt className="text-slate-400">{t('country')}</dt>
          <dd><InlineEdit label={t('country')} value={dest.country} onCommit={text('country', 60)} className="text-white" /></dd>
          <dt className="text-slate-400">{t('flag')}</dt>
          <dd><InlineEdit label={t('flag')} value={dest.flag} onCommit={text('flag', 8)} /></dd>
          <dt className="text-slate-400">{t('dailySpend')}</dt>
          <dd>
            <InlineEdit type="number" label={t('dailySpend')} value={dest.daily} display={<span className="text-white">{euros(dest.daily, lang)}</span>}
              onCommit={(v) => { const n = parseEuros(v); if (n) patch({ daily: Math.min(n, 2000) }) }} />
          </dd>
        </dl>
      </div>
      ) : (
      <div>
        <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('plans')}</p>
        <ul className="space-y-1.5">
          {dest.ideas.map((idea, i) => (
            <li key={`${i}-${idea}`} className="group flex items-start gap-2 text-sm text-slate-200">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-nest-400" />
              <span className="flex-1">{idea}</span>
              <button type="button" aria-label={`${t('remove')}: ${idea}`} onClick={() => patch({ ideas: dest.ideas.filter((_, j) => j !== i) })}
                className="text-slate-500 opacity-60 group-hover:opacity-100 hover:text-rose-300"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); addPlan() }}>
          <input value={plan} onChange={(e) => setPlan(e.target.value)} placeholder={t('planPh')} aria-label={t('addPlan')} maxLength={120}
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-nest-400 focus:outline-none" />
          <Button type="submit" variant="ghost" className="px-2.5 py-1.5" aria-label={t('addPlan')} title={t('addPlan')}>
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      </div>
      )}
    </GlassCard>
  )
}
