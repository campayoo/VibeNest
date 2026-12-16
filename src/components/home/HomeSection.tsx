import { useEffect, useRef, useState } from 'react'
import { Check, Paintbrush, Plus, RotateCcw, RotateCw, Trash2 } from 'lucide-react'
import {
  ADDABLE, addDecor, canRemove, FLOOR_SWATCHES, ITEM_SWATCHES, placeItem, recolorItem,
  removeItem, rotateItem, WALL_SWATCHES, type RoomDecor,
} from '../../lib/decor'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Item } from '../../lib/layout'
import { useRoomScene } from '../../lib/roomScene'
import { FORM_ICON, HOUSE_FORMS } from '../../lib/houseForm'
import { ROOM_STYLES, STYLE_IDS } from '../../lib/roomStyle'
import type { Profile, Trip, TripMode } from '../../lib/rooms'
import type { RoomAction } from '../../three/furniture/specs'
import ScenePanel from '../ScenePanel'
import BedsPanel from '../trip/BedsPanel'
import { Button, GlassCard } from '../ui'

const FURNITURE_EMOJI: Partial<Record<Item['type'], string>> = {
  plant: '🪴', lamp: '💡', rug: '🟫', sofa: '🛋️', beanbag: '🫘', shelf: '📚', desk: '🖥️', chair: '🪑',
  lantern: '🏮', pouf: '🟤', lowtable: '🍵', surfboard: '🏄', skis: '🎿',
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
  /** Abrir directamente en modo decorar (desde el botón de la casa de inicio). */
  startEditing?: boolean
  /** Se abrió desde las camas: bajar a «quién duerme dónde». */
  focusBeds?: boolean
}

/** Pastilla de elección (tipo de casa, estilo). */
const chip = (on: boolean) => cx('flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm ring-1 transition',
  on ? 'bg-accent/10 font-medium text-accent ring-accent/40' : 'bg-ink/5 text-ink-2 ring-ink/10 hover:bg-ink/10')

/**
 * La casa del viaje: habitación 3D que refleja el viaje (camas, maletas, pizarra…)
 * y que el grupo puede decorar: mover, girar, pintar, quitar y añadir muebles, y cambiar paredes y suelo.
 */
export default function HomeSection({ trip, mode, members, decor, onDecor, board, onAction, startEditing = false, focusBeds = false }: Props) {
  const { t } = useI18n()
  const [editing, setEditing] = useState(startEditing)
  const [selected, setSelected] = useState<string | null>(null)
  const [blocked, setBlocked] = useState(false)
  const bedsRef = useRef<HTMLDivElement>(null)
  /** Las camas llevan a «quién duerme dónde», justo debajo; el resto, a su sección. */
  const act = (a: RoomAction) => (a === 'sleep' ? bedsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : onAction(a))

  const { countryStyle, style, layout, shell, tripForm, form } = useRoomScene(trip, mode, decor)
  // Abierta desde las camas de la casa: bajar a «quién duerme dónde» una vez.
  useEffect(() => {
    if (focusBeds) bedsRef.current?.scrollIntoView({ block: 'center' })
  }, [focusBeds])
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
      <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-3 uppercase">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c) => (
          <button key={c} type="button" onClick={() => onPick(c)} aria-label={c}
            className={cx('grid h-7 w-7 place-items-center rounded-full ring-2 transition', value === c ? 'ring-ink' : 'ring-ink/10 hover:ring-ink/40')}
            style={{ background: c }}>
            {value === c && <Check className="h-3.5 w-3.5 mix-blend-difference text-ink" />}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <div className="relative">
        <ScenePanel interactive mode={mode} travelers={trip.travelers} onAction={act} board={board} place={trip.destination}
          layout={layout} shell={shell} form={form} edit={edit} className="aspect-square w-full sm:aspect-[16/9]" />
        {!editing && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-slate-950/70 px-3 py-1 text-xs text-white backdrop-blur">
            {FORM_ICON[form]} {t(`form_${form}`)} · {t(`style_${style}`)}{trip.destination && style === countryStyle ? ` · ${trip.destination.flag}` : ''}
          </span>
        )}
        <div className="absolute right-3 bottom-3 flex gap-2">
          <Button variant={editing ? 'primary' : 'ghost'} className="py-1.5 text-sm" onClick={() => { setEditing(!editing); setSelected(null) }}>
            {editing ? <><Check className="h-4 w-4" /> {t('done')}</> : <><Paintbrush className="h-4 w-4" /> {t('decorate')}</>}
          </Button>
        </div>
        {editing && (
          <p className={cx('pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full px-3 py-1 text-xs text-white backdrop-blur',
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
                <p className="mr-auto font-semibold text-ink">{t(`fur_${item.type}`)}</p>
                <Button variant="ghost" className="py-1.5 text-sm" onClick={() => commit(rotateItem(d, layout, item))}>
                  <RotateCw className="h-4 w-4" /> {t('rotate')}
                </Button>
                {canRemove(item.type) && (
                  <Button variant="ghost" className="py-1.5 text-sm hover:text-rose-600 dark:hover:text-rose-300" onClick={() => { onDecor(removeItem(d, item)); setSelected(null) }}>
                    <Trash2 className="h-4 w-4" /> {t('remove')}
                  </Button>
                )}
              </div>
              {swatch(ITEM_SWATCHES, item.color, (c) => onDecor(recolorItem(d, item, c)), t('color'))}
            </div>
          ) : null /* la pista «toca un mueble…» ya está sobre la escena */}
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-3 uppercase">{t('houseForm')}</p>
            <div className="flex flex-wrap gap-2">
              {HOUSE_FORMS.map((id) => (
                <button key={id} type="button" aria-pressed={form === id}
                  onClick={() => onDecor({ ...d, form: id === tripForm ? undefined : id })}
                  className={chip(form === id)}>
                  <span>{FORM_ICON[id]}</span> {t(`form_${id}`)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-3 uppercase">{t('roomStyle')}</p>
            <div className="flex flex-wrap gap-2">
              {STYLE_IDS.map((id) => (
                <button key={id} type="button" aria-pressed={style === id}
                  onClick={() => onDecor({ ...d, style: id === countryStyle ? undefined : id })}
                  className={chip(style === id)}>
                  <span>{ROOM_STYLES[id].icon}</span> {t(`style_${id}`)}
                  {id === countryStyle && trip.destination && <span className="text-ink-4">· {trip.destination.flag}</span>}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-3 uppercase">{t('addFurniture')}</p>
            <div className="flex flex-wrap gap-2">
              {ADDABLE.map((type) => (
                <button key={type} type="button" onClick={() => { const r = addDecor(d, layout, type); onDecor(r.decor); setSelected(r.id) }}
                  className="flex items-center gap-1.5 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink-2 ring-1 ring-ink/10 transition hover:bg-ink/10">
                  <span>{FURNITURE_EMOJI[type]}</span> {t(`fur_${type}`)} <Plus className="h-3.5 w-3.5 text-accent" />
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {swatch(WALL_SWATCHES, shell.wall, (wall) => onDecor({ ...d, wall }), t('walls'))}
            {swatch(FLOOR_SWATCHES, shell.floor, (floor) => onDecor({ ...d, floor }), t('floor'))}
          </div>
          {decor && Object.keys(decor).length > 0 && (
            <button type="button" onClick={() => { onDecor({}); setSelected(null) }} className="flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
              <RotateCcw className="h-4 w-4" /> {t('resetRoom')}
            </button>
          )}
        </GlassCard>
      ) : (
        <p className="text-center text-xs text-ink-3">{t('roomNote')}</p>
      )}
      <div ref={bedsRef}><BedsPanel members={members} travelers={trip.travelers} mode={mode} /></div>
    </>
  )
}
