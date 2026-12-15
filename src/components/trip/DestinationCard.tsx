import { Check, MapPin, Vote } from 'lucide-react'
import type { Suggestion } from '../../ai'
import { estimate, euros, type EstimateInput } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { usePlacePhoto } from '../../lib/photos'
import { GlassCard } from '../ui'

interface Props {
  dest: Suggestion
  /** Datos para calcular el coste por persona. */
  cost: Omit<EstimateInput, 'people'>
  selected: boolean
  onSelect: () => void
  /** Muestra el «por qué» y los planes (ideas de la IA). */
  detailed?: boolean
  /** Votación de destino: si está entre las opciones y cómo añadirlo o quitarlo. */
  inVote?: boolean
  onVote?: () => void
}

/** Tarjeta de destino seleccionable: bandera, ciudad, país, coste por persona y, opcionalmente, planes. */
export default function DestinationCard({ dest, cost, selected, onSelect, detailed, inVote, onVote }: Props) {
  const { t, lang } = useI18n()
  const price = estimate(dest, { ...cost, people: 1 }).perPerson
  const photo = usePlacePhoto(dest.city, undefined, dest.id)
  return (
    <GlassCard className={cx('relative overflow-hidden transition hover:bg-ink/12', selected && 'ring-2 ring-nest-400', inVote && 'ring-2 ring-amber-400')}>
      <button type="button" onClick={onSelect} aria-pressed={selected} className="flex h-full w-full flex-col text-left">
        <div className="relative h-28 w-full overflow-hidden bg-gradient-to-br from-nest-600/40 to-alt-500/20">
          {photo && <img src={photo} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} className="h-full w-full object-cover transition duration-500 hover:scale-105" />}
          <span className="absolute bottom-2 left-3 text-2xl drop-shadow">{dest.flag}</span>
        </div>
        <div className="flex flex-1 flex-col p-4">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{dest.city}</p>
            <p className="flex items-center gap-1 text-xs text-ink-3">
              <MapPin className="h-3 w-3" /> {dest.country}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">{euros(price, lang)}</p>
            <p className="text-[10px] text-ink-3">{t('perPerson')}</p>
          </div>
        </div>
        {detailed && dest.why && <p className="mt-2 text-xs text-accent">{dest.why}</p>}
        {detailed ? (
          <ul className="mt-2 flex-1 space-y-1 text-sm text-ink-2">
            {dest.ideas.map((i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-nest-400" />
                {i}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 line-clamp-1 text-xs text-ink-3">{dest.tags.map((x) => t(`i_${x}`)).join(' · ')}</p>
        )}
        {selected && (
          <span className="mt-3 inline-flex items-center gap-1 self-start rounded-full bg-nest-solid px-2 py-0.5 text-xs text-white">
            <Check className="h-3 w-3" /> {t('chosen')}
          </span>
        )}
        </div>
      </button>
      {onVote && (
        <button type="button" onClick={onVote} aria-pressed={inVote}
          className={cx('absolute top-2 right-2 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur',
            inVote ? 'bg-amber-400 text-slate-950' : 'bg-white/85 text-slate-800 hover:bg-white')}>
          <Vote className="h-3.5 w-3.5" /> {inVote ? t('inVote') : t('addToVote')}
        </button>
      )}
    </GlassCard>
  )
}
