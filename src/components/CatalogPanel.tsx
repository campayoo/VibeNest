import { Armchair, BedDouble, BedSingle, LampFloor, Luggage, Monitor, PiggyBank, Presentation, RectangleHorizontal, Sofa, Sprout, type LucideIcon } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { FURNITURE_TYPES, type FurnitureType } from '../three/furniture/specs'
import { GlassCard } from './ui'

const ICONS: Record<FurnitureType, LucideIcon> = {
  bed: BedDouble, bunk: BedSingle, desk: Monitor, chair: Armchair, sofa: Sofa, plant: Sprout,
  lamp: LampFloor, rug: RectangleHorizontal, suitcase: Luggage, whiteboard: Presentation, piggy: PiggyBank,
}

/** Rejilla de muebles del catálogo; al pulsar uno se añade en el primer hueco libre. */
export default function CatalogPanel({ count, onAdd }: { count: number; onAdd: (t: FurnitureType) => void }) {
  const { t } = useI18n()
  return (
    <GlassCard className="p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-white">{t('catalogTitle')}</h2>
        <span className="text-xs text-slate-400">{count} {t('items')}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
        {FURNITURE_TYPES.map((type) => {
          const Icon = ICONS[type]
          const label = t(`it_${type}`)
          return (
            <button key={type} type="button" onClick={() => onAdd(type)} title={label}
              className="flex flex-col items-center gap-1 rounded-xl bg-white/5 px-1 py-2 text-[11px] text-slate-300 transition hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-nest-300 focus-visible:outline-none">
              <Icon className="h-5 w-5" />
              <span className="w-full truncate text-center">{label}</span>
            </button>
          )
        })}
      </div>
    </GlassCard>
  )
}
