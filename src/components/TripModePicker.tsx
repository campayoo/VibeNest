import { useI18n } from '../lib/i18n'
import type { TripMode } from '../lib/rooms'
import { Segmented } from './ui'

/** Selector Low-Cost / Equilibrado / High-Cost, reutilizado en el acceso y en la sala. */
export default function TripModePicker({ value, onChange }: { value: TripMode; onChange: (m: TripMode) => void }) {
  const { t } = useI18n()
  const options = [
    { value: 'low', label: t('low') },
    { value: 'mid', label: t('mid') },
    { value: 'high', label: t('high') },
  ] as const
  return <Segmented value={value} options={options} onChange={onChange} />
}
