import { useMemo, useRef, useState } from 'react'
import { Check, Paintbrush, Plus, RotateCcw, RotateCw, Trash2 } from 'lucide-react'
import {
  ADDABLE, addDecor, applyDecor, canRemove, decorTheme, FLOOR_SWATCHES, ITEM_SWATCHES, placeItem, recolorItem,
  removeItem, rotateItem, WALL_SWATCHES, type RoomDecor,
} from '../../lib/decor'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Item } from '../../lib/layout'
import { reflectTrip } from '../../lib/reflection'
import type { Profile, Trip, TripMode } from '../../lib/rooms'
import type { RoomAction } from '../../three/furniture/specs'
import { THEMES } from '../../three/theme'
import ScenePanel from '../ScenePanel'
import BedsPanel from '../trip/BedsPanel'
import { Button, GlassCard } from '../ui'

const FURNITURE_EMOJI: Partial<Record<Item['type'], string>> = {
  plant: '🪴', lamp: '💡', rug: '🟫', sofa: '🛋️', beanbag: '🫘', shelf: '📚', desk: '🖥️', chair: '🪑',
}

interface Props {
  trip: Trip
  mode: TripMode
  members: Profile[]
  decor?: RoomDecor
  onDecor: (d: RoomDecor) => void
  board: string[]
  /** Objetos que abren otra sección del viaje. */
  onAction: (a: Exclude<RoomAction, 'sleep'>) => void
}

/**
 * La casa del viaje: habitación 3D que refleja el viaje (camas, maletas, pizarra…)
 * y que el grupo puede decorar: mover, girar, pintar, quitar y añadir muebles, y cambiar paredes y suelo.
 */
export default function HomeSection({ trip, mode, members, decor, onDecor, board, onAction }: Props) {
  const { t } = useI18n()
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [blocked, setBlocked] = useState(false)
  const bedsRef = useRef<HTMLDivElement>(null)
  /** Las camas llevan a «quién duerme dónde», justo debajo; el resto, a su sección. */
  const act = (a: RoomAction) => (a === 'sleep' ? bedsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : onAction(a))

  const base = useMemo(() => reflectTrip(trip, mode), [trip, mode])
  const layout = useMemo(() => applyDecor(base, decor), [base, decor])
  const shell = decorTheme(THEMES[mode], decor)
  const item = layout.find((i) => i.id === selected)
  const d = decor ?? {}

  /** Aplica un cambio; si el mueble chocaría con otro, avisa un momento y no lo mueve. */
  const commit = (next: RoomDecor | null) => {
    if (next) return onDecor(next)
    setBlocked(true)
    setTimeout(() => setBlocked(false), 1400)
  }

  const edit = editing ? {
    selected,
    onSelect: setSelected,
    onMove: (it: Item, x: number, z: number) => commit(placeItem(d, layout, it, { x, z, rot: it.rot })),
  } : undefined

  const swatch = (colors: string[], value: string | undefined, onPick: (c: string) => void, label: string) => (
    <div>
      <p className="mb-1.5 text-xs font-medium tracking-wide text-slate-400 uppercase">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c) => (
          <button key={c} type="button" onClick={() => onPick(c)} aria-label={c}
            className={cx('grid h-7 w-7 place-items-center rounded-full ring-2 transition', value === c ? 'ring-white' : 'ring-white/10 hover:ring-white/40')}
            style={{ background: c }}>
            {value === c && <Check className="h-3.5 w-3.5 mix-blend-difference text-white" />}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <div className="relative">
        <ScenePanel interactive mode={mode} travelers={trip.travelers} onAction={act} board={board}
          layout={layout} shell={shell} edit={edit} className="aspect-square w-full sm:aspect-[16/9]" />
        <div className="absolute top-3 right-3 flex gap-2">
          <Button variant={editing ? 'primary' : 'ghost'} className="py-1.5 text-sm" onClick={() => { setEditing(!editing); setSelected(null) }}>
            {editing ? <><Check className="h-4 w-4" /> {t('done')}</> : <><Paintbrush className="h-4 w-4" /> {t('decorate')}</>}
          </Button>
        </div>
        {editing && (
          <p className={cx('pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full px-3 py-1 text-xs text-white backdrop-blur',
            blocked ? 'bg-rose-500/80' : 'bg-slate-950/70')}>
            {blocked ? t('noRoom') : item ? t('dragHint') : t('selectHint')}
          </p>
        )}
      </div>

      {editing ? (
        <GlassCard className="space-y-4 p-4">
          {item ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto font-semibold text-white">{t(`fur_${item.type}`)}</p>
                <Button variant="ghost" className="py-1.5 text-sm" onClick={() => commit(rotateItem(d, layout, item))}>
                  <RotateCw className="h-4 w-4" /> {t('rotate')}
                </Button>
                {canRemove(item.type) && (
                  <Button variant="ghost" className="py-1.5 text-sm hover:text-rose-300" onClick={() => { onDecor(removeItem(d, item)); setSelected(null) }}>
                    <Trash2 className="h-4 w-4" /> {t('remove')}
                  </Button>
                )}
              </div>
              {swatch(ITEM_SWATCHES, item.color, (c) => onDecor(recolorItem(d, item, c)), t('color'))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">{t('selectHint')}</p>
          )}
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('addFurniture')}</p>
            <div className="flex flex-wrap gap-2">
              {ADDABLE.map((type) => (
                <button key={type} type="button" onClick={() => { const r = addDecor(d, layout, type); onDecor(r.decor); setSelected(r.id) }}
                  className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10">
                  <span>{FURNITURE_EMOJI[type]}</span> {t(`fur_${type}`)} <Plus className="h-3.5 w-3.5 text-nest-300" />
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {swatch(WALL_SWATCHES, shell.wall, (wall) => onDecor({ ...d, wall }), t('walls'))}
            {swatch(FLOOR_SWATCHES, shell.floor, (floor) => onDecor({ ...d, floor }), t('floor'))}
          </div>
          {decor && Object.keys(decor).length > 0 && (
            <button type="button" onClick={() => { onDecor({}); setSelected(null) }} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
              <RotateCcw className="h-4 w-4" /> {t('resetRoom')}
            </button>
          )}
        </GlassCard>
      ) : (
        <p className="text-center text-xs text-slate-400">{t('roomNote')}</p>
      )}
      <div ref={bedsRef}><BedsPanel members={members} travelers={trip.travelers} mode={mode} /></div>
    </>
  )
}
