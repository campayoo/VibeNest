import { useState } from 'react'
import { ArrowRight, MapPin, Receipt, Sun } from 'lucide-react'
import { bySlot, CAT_EMOJI, mapsUrl, SLOTS, type Activity, type Slot } from '../../lib/activities'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Trip } from '../../lib/rooms'
import { GlassCard } from '../ui'
import type { Section } from './TripNav'

/** Momento del día según la hora (para resaltar el siguiente plan). */
const slotNow = (h: number): Slot => (h < 13 ? 'am' : h < 20 ? 'pm' : 'night')

interface Props {
  trip: Trip
  activities: Activity[]
  /** Día del viaje (0 = primero). */
  day: number
  /** Vista previa antes de salir (no resalta «ahora»). */
  preview?: boolean
  go: (s: Section) => void
}

/**
 * Modo «Hoy viajamos»: durante el viaje, el resumen se convierte en el día de hoy.
 * Los planes en orden con el siguiente destacado, cómo llegar en un toque, lo de mañana y apuntar un gasto.
 */
export default function TodayCard({ trip, activities, day, preview, go }: Props) {
  const { t } = useI18n()
  const [hour] = useState(() => new Date().getHours())
  const today = activities.filter((a) => a.day === day).sort(bySlot)
  const tomorrow = day + 1 < tripDays(trip) ? activities.filter((a) => a.day === day + 1).sort(bySlot) : []
  const next = preview ? undefined : today.find((a) => !a.done && SLOTS.indexOf(a.slot ?? 'pm') >= SLOTS.indexOf(slotNow(hour)))

  return (
    <GlassCard className="space-y-4 p-5">
      <div className="flex items-center gap-2">
        <Sun className="h-5 w-5 text-accent" />
        <h2 className="mr-auto text-xl font-semibold text-ink">{preview ? `${t('previewDay')} ${day + 1}` : t('todayTitle')}</h2>
        <button type="button" onClick={() => go('money')} className="flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1.5 text-sm text-ink-2 hover:bg-ink/10">
          <Receipt className="h-4 w-4" /> {t('addExpenseShort')}
        </button>
      </div>
      {today.length ? (
        <ol className="space-y-2">
          {today.map((a) => (
            <li key={a.id} className={cx('flex items-center gap-3 rounded-xl p-3', a === next ? 'bg-accent/10 ring-1 ring-accent/40' : 'bg-inset', a.done && 'opacity-60')}>
              <span className="text-xl">{CAT_EMOJI[a.cat]}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-ink-3 uppercase">{t(`slot_${a.slot ?? 'pm'}`)}{a === next ? ` · ${t('upNext')}` : ''}</span>
                <span className="block font-medium text-ink">{a.title}</span>
              </span>
              <a href={mapsUrl(a)} target="_blank" rel="noopener noreferrer" aria-label={t('seeMap')}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-accent shadow-sm"><MapPin className="h-5 w-5" /></a>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-ink-3">{t('todayFree')}</p>
      )}
      {tomorrow.length > 0 && (
        <p className="text-sm text-ink-3">
          <span className="font-medium text-ink-2">{t('tomorrowPlans')}:</span> {tomorrow.map((a) => a.title).join(' · ')}
        </p>
      )}
      <button type="button" onClick={() => go('plan')} className="flex items-center gap-1 text-sm font-medium text-accent">
        {t('fullPlan')} <ArrowRight className="h-4 w-4" />
      </button>
    </GlassCard>
  )
}
