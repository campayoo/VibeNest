import { GraduationCap, Plane, Route, Zap, type LucideIcon } from 'lucide-react'
import { AIRPORTS } from '../../data/airports'
import { INTERESTS } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import { cx } from '../../lib/cx'
import { plusDays, TRIP_KINDS, tripDays, weekendAfter, type Room, type Trip, type TripKind, type TripMode } from '../../lib/rooms'
import TripModePicker from '../TripModePicker'
import { Chip, FieldLabel, TextField } from '../ui'

interface Props {
  room: Room
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
}

/** Atajos de fechas: fines de semana (viernes a domingo) cercanos. */
const QUICK_WEEKENDS = [['nextWeekend', 1], ['weekendIn2w', 14], ['weekendIn1m', 28]] as const

const KIND_ICON: Record<TripKind, LucideIcon> = { getaway: Zap, tour: Route, stay: GraduationCap }

/** Paso 1: cuándo, cuántos, desde dónde, estilo, presupuesto y gustos del grupo. */
export default function BasicsStep({ room, onTrip, onMode }: Props) {
  const { t } = useI18n()
  const { trip } = room
  const toggle = (i: (typeof INTERESTS)[number]) =>
    onTrip({ interests: trip.interests.includes(i) ? trip.interests.filter((x) => x !== i) : [...trip.interests, i] })

  const kind = trip.kind ?? 'getaway'
  /** Cambiar de modalidad ajusta las fechas a algo razonable (estancia ≈ 5 meses, escapada ≈ 5 días). */
  const setKind = (k: TripKind) => {
    const days = tripDays(trip)
    const end = k === 'stay' && days < 30 ? plusDays(trip.start, 150)
      : k === 'tour' && (days < 7 || days > 45) ? plusDays(trip.start, 9)
      : k === 'getaway' && days > 45 ? plusDays(trip.start, 4)
      : trip.end
    onTrip({ kind: k, end })
  }

  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>{t('kind')}</FieldLabel>
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-3">
          {TRIP_KINDS.map((k) => {
            const Icon = KIND_ICON[k]
            return (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                className={cx('flex items-start gap-3 rounded-2xl border p-3 text-left transition',
                  kind === k ? 'border-nest-400 bg-nest-500/20' : 'border-ink/10 bg-ink/5 hover:bg-ink/10')}>
                <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', kind === k ? 'bg-nest-500 text-white' : 'bg-ink/10 text-ink-2')}>
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{t(`k_${k}`)}</span>
                  <span className="block text-xs text-ink-3">{t(`kb_${k}`)}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {kind !== 'stay' && (
        <div className="flex flex-wrap gap-2">
          {QUICK_WEEKENDS.map(([key, days]) => {
            const w = weekendAfter(days)
            return <Chip key={key} active={trip.start === w.start && trip.end === w.end} onClick={() => onTrip(w)}>{t(key)}</Chip>
          })}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('start')} type="date" value={trip.start}
          onChange={(e) => onTrip({ start: e.target.value, end: e.target.value > trip.end ? e.target.value : trip.end })} />
        <TextField label={t('end')} type="date" value={trip.end} min={trip.start}
          onChange={(e) => onTrip({ end: e.target.value })} />
        <TextField label={kind === 'stay' ? t('flatmates') : t('travelers')} type="number" inputMode="numeric" min={1} max={20} value={trip.travelers}
          onChange={(e) => onTrip({ travelers: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} />
        <label className="block">
          <FieldLabel>{t('airport')}</FieldLabel>
          <span className="relative block">
            <Plane className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <select value={trip.airport} onChange={(e) => onTrip({ airport: e.target.value })}
              className="w-full appearance-none rounded-xl border border-ink/10 bg-inset py-2.5 pr-3 pl-9 text-ink focus:border-nest-400 focus:outline-none">
              {AIRPORTS.map((a) => (
                <option key={a.iata} value={a.iata}>{a.city} ({a.iata})</option>
              ))}
            </select>
          </span>
        </label>
      </div>

      <div>
        <FieldLabel>{t('tripMode')}</FieldLabel>
        <TripModePicker value={room.mode} onChange={onMode} />
      </div>

      <TextField label={t('budget')} type="number" inputMode="numeric" min={0} step={50} placeholder={t('budgetPh')}
        value={trip.budget ?? ''} onChange={(e) => onTrip({ budget: e.target.value ? Number(e.target.value) : undefined })} />

      <div>
        <FieldLabel>{t('interests')}</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <Chip key={i} active={trip.interests.includes(i)} onClick={() => toggle(i)}>{t(`i_${i}`)}</Chip>
          ))}
        </div>
      </div>
    </div>
  )
}
