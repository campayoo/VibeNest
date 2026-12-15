import { Check, MapPin } from 'lucide-react'
import type { Suggestion } from '../../ai'
import { estimate, euros, type EstimateInput } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { GlassCard } from '../ui'

interface Props {
  dest: Suggestion
  /** Datos para calcular el coste por persona. */
  cost: Omit<EstimateInput, 'people'>
  selected: boolean
  onSelect: () => void
  /** Muestra el «por qué» y los planes (ideas de la IA). */
  detailed?: boolean
}

/** Tarjeta de destino seleccionable: bandera, ciudad, país, coste por persona y, opcionalmente, planes. */
export default function DestinationCard({ dest, cost, selected, onSelect, detailed }: Props) {
  const { t, lang } = useI18n()
  const price = estimate(dest, { ...cost, people: 1 }).perPerson
  return (
    <GlassCard className={cx('transition hover:bg-white/12', selected && 'ring-2 ring-nest-400')}>
      <button type="button" onClick={onSelect} aria-pressed={selected} className="flex h-full w-full flex-col p-4 text-left">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">
              <span className="mr-1.5">{dest.flag}</span>
              {dest.city}
            </p>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <MapPin className="h-3 w-3" /> {dest.country}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold text-emerald-300">{euros(price, lang)}</p>
            <p className="text-[10px] text-slate-400">{t('perPerson')}</p>
          </div>
        </div>
        {detailed && dest.why && <p className="mt-2 text-xs text-nest-300">{dest.why}</p>}
        {detailed ? (
          <ul className="mt-2 flex-1 space-y-1 text-sm text-slate-300">
            {dest.ideas.map((i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-nest-400" />
                {i}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 line-clamp-1 text-xs text-slate-400">{dest.tags.map((x) => t(`i_${x}`)).join(' · ')}</p>
        )}
        {selected && (
          <span className="mt-3 inline-flex items-center gap-1 self-start rounded-full bg-nest-500 px-2 py-0.5 text-xs text-white">
            <Check className="h-3 w-3" /> {t('chosen')}
          </span>
        )}
      </button>
    </GlassCard>
  )
}
