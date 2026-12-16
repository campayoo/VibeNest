import { GraduationCap, Minus, Plane, Plus, Route, Zap, type LucideIcon } from 'lucide-react'
import { AIRPORTS } from '../../data/airports'
import { INTERESTS } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import { cx } from '../../lib/cx'
import { plusDays, TRIP_KINDS, tripDays, weekendAfter, type Room, type Trip, type TripKind, type TripMode } from '../../lib/rooms'
import TripModePicker from '../TripModePicker'
import { Chip, FieldLabel, TextField } from '../ui'

/**
 * Pantallas de los datos básicos. Al crear un viaje se usa `details` (tipo, cuándo y cuántos en una sola pantalla);
 * desde Ajustes se edita cada dato por separado.
 */
export type BasicsPart = 'details' | 'kind' | 'when' | 'who' | 'likes'

interface Props {
  room: Room
  part: BasicsPart
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
}

/** Atajos de fechas: fines de semana (viernes a domingo) cercanos. */
const QUICK_WEEKENDS = [['nextWeekend', 1], ['weekendIn2w', 14], ['weekendIn1m', 28]] as const

const KIND_ICON: Record<TripKind, LucideIcon> = { getaway: Zap, tour: Route, stay: GraduationCap }

/** Datos básicos del viaje, repartidos en pantallas de una sola pregunta: tipo, cuándo, quiénes y gustos. */
export default function BasicsStep({ room, part, onTrip, onMode }: Props) {
  const { t } = useI18n()
  const { trip } = room
  const toggle = (i: (typeof INTERESTS)[number]) =>
    onTrip({ interests: trip.interests.includes(i) ? trip.interests.filter((x) => x !== i) : [...trip.interests, i] })

  const kind = trip.kind ?? 'getaway'
  const setPeople = (n: number) => onTrip({ travelers: Math.min(20, Math.max(1, n)) })
  /** Cambiar de modalidad ajusta las fechas a algo razonable (estancia ≈ 5 meses, escapada ≈ 5 días). */
  const setKind = (k: TripKind) => {
    const days = tripDays(trip)
    const end = k === 'stay' && days < 30 ? plusDays(trip.start, 150)
      : k === 'tour' && (days < 7 || days > 45) ? plusDays(trip.start, 9)
      : k === 'getaway' && days > 45 ? plusDays(trip.start, 4)
      : trip.end
    onTrip({ kind: k, end })
  }

  const kindCards = (
    <div role="radiogroup" className="grid grid-cols-1 gap-3">
      {TRIP_KINDS.map((k) => {
        const Icon = KIND_ICON[k]
        return (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={cx('flex items-start gap-3 rounded-2xl border p-4 text-left transition',
              kind === k ? 'border-nest-400 bg-nest-500/20' : 'border-ink/10 bg-ink/5 hover:bg-ink/10')}>
            <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', kind === k ? 'bg-nest-solid text-white' : 'bg-ink/10 text-ink-2')}>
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
  )

  /** Tipo de viaje en una fila de botones (pantalla «details», donde comparte espacio con fechas y viajeros). */
  const kindRow = (
    <div role="radiogroup" aria-label={t('q_kind')} className="grid grid-cols-3 gap-2">
      {TRIP_KINDS.map((k) => {
        const Icon = KIND_ICON[k]
        return (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={cx('flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-center text-sm font-medium transition',
              kind === k ? 'border-nest-400 bg-nest-500/20 text-ink' : 'border-ink/10 bg-ink/5 text-ink-2 hover:bg-ink/10')}>
            <Icon className={cx('h-5 w-5', kind === k ? 'text-accent' : 'text-ink-3')} />
            <span className="leading-tight">{t(`k_${k}`)}</span>
          </button>
        )
      })}
    </div>
  )

  const when = (
    <div className="space-y-5">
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
      </div>
    </div>
  )

  const who = (
    <div className="grid grid-cols-1 gap-4">
      <div>
        <FieldLabel>{kind === 'stay' ? t('flatmates') : t('travelers')}</FieldLabel>
        <div className="flex items-center justify-center gap-6 rounded-2xl bg-inset p-4">
          {[-1, 1].map((d) => (
            <button key={d} type="button" aria-label={d < 0 ? '−' : '+'} onClick={() => setPeople(trip.travelers + d)}
              className={cx('grid h-12 w-12 place-items-center rounded-full bg-surface text-ink shadow-sm', d > 0 && 'order-last')}>
              {d < 0 ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </button>
          ))}
          <span className="font-display min-w-12 text-center text-4xl font-semibold text-ink">{trip.travelers}</span>
        </div>
      </div>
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
  )

  if (part === 'details') {
    return (
      <div className="space-y-7">
        {kindRow}
        <section><h3 className="mb-3 font-display text-xl font-semibold text-ink">{t('q_when')}</h3>{when}</section>
        <section><h3 className="mb-3 font-display text-xl font-semibold text-ink">{t('q_who')}</h3>{who}</section>
      </div>
    )
  }
  if (part === 'kind') return kindCards
  if (part === 'when') return when
  if (part === 'who') return who

  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap gap-2 text-base">
          {INTERESTS.map((i) => (
            <Chip key={i} active={trip.interests.includes(i)} onClick={() => toggle(i)}>{t(`i_${i}`)}</Chip>
          ))}
        </div>
      </div>
      <div>
        <FieldLabel>{t('tripMode')}</FieldLabel>
        <TripModePicker value={room.mode} onChange={onMode} />
      </div>

      <TextField label={t('budget')} type="number" inputMode="numeric" min={0} step={50} placeholder={t('budgetPh')}
        value={trip.budget ?? ''} onChange={(e) => onTrip({ budget: e.target.value ? Number(e.target.value) : undefined })} />

    </div>
  )
}
