import { Sparkles } from 'lucide-react'
import { INTERESTS } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { Button, Chip, FieldLabel, TextField } from '../ui'

interface Props {
  trip: Trip
  wish: string
  loading: boolean
  onChange: (patch: Partial<Trip>) => void
  onWish: (w: string) => void
  onGenerate: () => void
}

/** Datos del viaje que recibe la IA: origen, fechas, viajeros, presupuesto, intereses y deseo libre. */
export default function TripForm({ trip, wish, loading, onChange, onWish, onGenerate }: Props) {
  const { t } = useI18n()
  const toggle = (i: (typeof INTERESTS)[number]) =>
    onChange({ interests: trip.interests.includes(i) ? trip.interests.filter((x) => x !== i) : [...trip.interests, i] })

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onGenerate()
      }}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <TextField className="col-span-2 sm:col-span-1" label={t('origin')} value={trip.origin} maxLength={40}
          onChange={(e) => onChange({ origin: e.target.value })} />
        <TextField label={t('start')} type="date" value={trip.start}
          onChange={(e) => onChange({ start: e.target.value, end: e.target.value > trip.end ? e.target.value : trip.end })} />
        <TextField label={t('end')} type="date" value={trip.end} min={trip.start}
          onChange={(e) => onChange({ end: e.target.value })} />
        <TextField label={t('travelers')} type="number" min={1} max={20} value={trip.travelers}
          onChange={(e) => onChange({ travelers: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} />
        <TextField label={t('budget')} type="number" min={0} step={50} placeholder={t('budgetPh')} value={trip.budget ?? ''}
          onChange={(e) => onChange({ budget: e.target.value ? Number(e.target.value) : undefined })} />
      </div>

      <div>
        <FieldLabel>{t('interests')}</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <Chip key={i} active={trip.interests.includes(i)} onClick={() => toggle(i)}>
              {t(`i_${i}`)}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextField className="flex-1" label={t('wish')} placeholder={t('wishPh')} value={wish} maxLength={240}
          onChange={(e) => onWish(e.target.value)} />
        <Button type="submit" disabled={loading} className="sm:w-48">
          <Sparkles className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
          {loading ? t('generating') : t('generate')}
        </Button>
      </div>
    </form>
  )
}
