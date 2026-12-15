import { useI18n } from '../lib/i18n'
import type { TripMode } from '../lib/rooms'
import { Segmented } from './ui'

/** Selector de estilo de gasto (Ahorro / Equilibrado / Capricho), usado en el asistente del viaje. */
export default function TripModePicker({ value, onChange }: { value: TripMode; onChange: (m: TripMode) => void }) {
  const { t } = useI18n()
  const options = [
    { value: 'low', label: t('low') },
    { value: 'mid', label: t('mid') },
    { value: 'high', label: t('high') },
  ] as const
  return <Segmented value={value} options={options} onChange={onChange} />
}
