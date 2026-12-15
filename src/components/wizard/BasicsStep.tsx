import { Plane } from 'lucide-react'
import { AIRPORTS } from '../../data/airports'
import { INTERESTS } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import type { Room, Trip, TripMode } from '../../lib/rooms'
import TripModePicker from '../TripModePicker'
import { Chip, FieldLabel, TextField } from '../ui'

interface Props {
  room: Room
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
}

/** Paso 1: cuándo, cuántos, desde dónde, estilo, presupuesto y gustos del grupo. */
export default function BasicsStep({ room, onTrip, onMode }: Props) {
  const { t } = useI18n()
  const { trip } = room
  const toggle = (i: (typeof INTERESTS)[number]) =>
    onTrip({ interests: trip.interests.includes(i) ? trip.interests.filter((x) => x !== i) : [...trip.interests, i] })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('start')} type="date" value={trip.start}
          onChange={(e) => onTrip({ start: e.target.value, end: e.target.value > trip.end ? e.target.value : trip.end })} />
        <TextField label={t('end')} type="date" value={trip.end} min={trip.start}
          onChange={(e) => onTrip({ end: e.target.value })} />
        <TextField label={t('travelers')} type="number" inputMode="numeric" min={1} max={20} value={trip.travelers}
          onChange={(e) => onTrip({ travelers: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} />
        <label className="block">
          <FieldLabel>{t('airport')}</FieldLabel>
          <span className="relative block">
            <Plane className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select value={trip.airport} onChange={(e) => onTrip({ airport: e.target.value })}
              className="w-full appearance-none rounded-xl border border-white/10 bg-slate-950/50 py-2.5 pr-3 pl-9 text-white focus:border-nest-400 focus:outline-none">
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
