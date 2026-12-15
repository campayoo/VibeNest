import type { Suggestion } from '../../ai'
import { euros, parseEuros } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { GlassCard, InlineEdit } from '../ui'

/**
 * Destino personalizable: nombre, país, bandera y gasto diario se editan en el sitio.
 * Los cambios se sincronizan con el grupo (los planes viven en la pizarra, ver PlanBoard).
 */
export default function DestinationPanel({ trip, onTrip }: { trip: Trip; onTrip: (p: Partial<Trip>) => void }) {
  const { t, lang } = useI18n()
  const dest = trip.destination
  if (!dest) return null

  const patch = (p: Partial<Suggestion>) => onTrip({ destination: { ...dest, ...p } })
  const text = (key: 'city' | 'country' | 'flag', max: number) => (v: string) => patch({ [key]: v.slice(0, max) })

  return (
    <GlassCard className="space-y-4 p-5">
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
    </GlassCard>
  )
}
