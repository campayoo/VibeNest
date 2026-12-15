import { useMemo, useState } from 'react'
import { CalendarCheck, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { bestWindows, dayCounts, type Availability } from '../../lib/availability'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { localIso, tripDays, type Profile, type Trip } from '../../lib/rooms'
import { useTripDates } from '../../lib/useTripDates'
import { Avatar, BackHeader, Button, GlassCard } from '../ui'

interface Props {
  trip: Trip
  me: Profile
  members: Profile[]
  availability: Availability
  onMine: (days: string[]) => void
  onUse: (dates: Pick<Trip, 'start' | 'end'>) => void
  onBack: () => void
}

/** Lunes de la semana (la cuadrícula empieza en lunes). */
const mondayIndex = (d: Date) => (d.getDay() + 6) % 7

/**
 * «¿Cuándo podéis?»: cada uno marca en el calendario los días que puede y se ve en qué días
 * coincidís (más intenso = más gente). Debajo, las mejores fechas para la duración del viaje, listas para usar.
 */
export default function DatesPanel({ trip, me, members, availability, onMine, onUse, onBack }: Props) {
  const { t, lang } = useI18n()
  const dates = useTripDates()
  const [month, setMonth] = useState(() => {
    const d = new Date(trip.start + 'T12:00:00')
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [length, setLength] = useState(() => Math.min(tripDays(trip), 21))

  const mine = availability.get(me.id) ?? new Set<string>()
  const counts = useMemo(() => dayCounts(availability), [availability])
  const windows = useMemo(() => bestWindows(availability, members, length), [availability, members, length])
  const answered = members.filter((m) => availability.get(m.id)?.size).length
  const [today] = useState(() => localIso(new Date()))

  const first = mondayIndex(month)
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array<null>(first).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => localIso(new Date(month.getFullYear(), month.getMonth(), i + 1)))]
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i)))
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const toggle = (iso: string) => onMine(mine.has(iso) ? [...mine].filter((d) => d !== iso) : [...mine, iso])

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackHeader title={t('commonDates')} backLabel={t('backToSummary')} onBack={onBack} />
      <p className="text-ink-2">{t('commonDatesText')}</p>

      <GlassCard className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} aria-label={t('prevMonth')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5">
            <ChevronLeft className="h-5 w-5 text-ink-2" />
          </button>
          <p className="font-semibold text-ink first-letter:uppercase">{new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(month)}</p>
          <button type="button" onClick={() => shift(1)} aria-label={t('nextMonth')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5">
            <ChevronRight className="h-5 w-5 text-ink-2" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {weekdays.map((w, i) => <span key={i} className="pb-1 text-xs font-medium text-ink-4 uppercase">{w}</span>)}
          {cells.map((iso, i) => {
            if (!iso) return <span key={`e${i}`} />
            const n = counts.get(iso) ?? 0
            const past = iso < today
            const isMine = mine.has(iso)
            const inTrip = iso >= trip.start && iso <= trip.end
            return (
              <button key={iso} type="button" disabled={past} onClick={() => toggle(iso)} aria-pressed={isMine}
                aria-label={`${iso}: ${n}/${members.length}`}
                className={cx('relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition',
                  past ? 'text-ink-4/50' : 'text-ink hover:ring-2 hover:ring-accent/40',
                  isMine && 'ring-2 ring-accent', inTrip && 'underline decoration-2 underline-offset-4')}
                style={n ? { background: `color-mix(in srgb, var(--accent) ${Math.round(15 + (n / Math.max(members.length, 1)) * 60)}%, transparent)` } : undefined}>
                <span className={cx(n === members.length && n > 1 && 'font-bold')}>{Number(iso.slice(8))}</span>
                {n > 0 && <span className="text-[10px] leading-none text-ink-2">{n}/{members.length}</span>}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-ink-3">
          {t('datesLegend')} · {answered}/{members.length} {t('haveMarked')}
        </p>
      </GlassCard>

      <GlassCard className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <p className="mr-auto flex items-center gap-2 font-semibold text-ink"><CalendarCheck className="h-4 w-4 text-accent" /> {t('bestDates')}</p>
          <div className="flex items-center gap-2 text-sm text-ink-2">
            <button type="button" aria-label="−" onClick={() => setLength(Math.max(1, length - 1))} className="grid h-8 w-8 place-items-center rounded-full bg-ink/5"><Minus className="h-4 w-4" /></button>
            <span className="min-w-16 text-center">{length} {t(length === 1 ? 'dayWord' : 'daysWord')}</span>
            <button type="button" aria-label="+" onClick={() => setLength(Math.min(60, length + 1))} className="grid h-8 w-8 place-items-center rounded-full bg-ink/5"><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        {windows.length ? (
          <ul className="space-y-2">
            {windows.map((w) => {
              const current = w.start === trip.start && w.end === trip.end
              return (
                <li key={w.start} className="flex flex-wrap items-center gap-3 rounded-xl bg-inset p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink first-letter:uppercase">
                      {new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(w.start + 'T12:00:00'))} {dates(w)}
                    </p>
                    <p className="text-sm text-ink-3">{w.who.length}/{members.length} {t('canGo')}</p>
                  </div>
                  <div className="flex -space-x-2">{w.who.slice(0, 6).map((m) => <Avatar key={m.id} name={m.name} color={m.color} emoji={m.emoji} size={28} />)}</div>
                  <Button variant={current ? 'ghost' : 'primary'} className="py-1.5 text-sm" disabled={current} onClick={() => onUse({ start: w.start, end: w.end })}>
                    {current ? t('theseAreDates') : t('useDates')}
                  </Button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">{t('noCommonYet')}</p>
        )}
      </GlassCard>
    </div>
  )
}
