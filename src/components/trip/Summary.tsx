import { useState } from 'react'
import { BedDouble, CalendarHeart, Check, ChevronRight, Eye, Sparkles } from 'lucide-react'
import { stayTitle } from '../../data/stays'
import type { Activity } from '../../lib/activities'
import { cx } from '../../lib/cx'
import { useI18n, type TKey } from '../../lib/i18n'
import { nextSteps, type NextStep, type StepId } from '../../lib/nextSteps'
import type { Profile, Room, Trip } from '../../lib/rooms'
import type { PackState } from '../../lib/tripDoc'
import { tripPhase } from '../../lib/tripInfo'
import { GlassCard } from '../ui'
import type { Step } from '../wizard/TripWizard'
import RouteCard from './RouteCard'
import DestinationVote from './DestinationVote'
import TodayCard from './TodayCard'
import TripInfo from './TripInfo'
import type { Section } from './TripNav'
import { useInvite } from './useInvite'

const STEP_TEXT: Record<StepId, TKey> = { dest: 'ns_dest', invite: 'ns_invite', stay: 'ns_stay', plans: 'ns_plans', pack: 'ns_pack' }
const STEP_TODO: Record<StepId, TKey> = { dest: 'ns_dest_todo', invite: 'ns_invite_todo', stay: 'ns_stay_todo', plans: 'ns_plans_todo', pack: 'ns_pack_todo' }

interface Props {
  room: Room
  activities: Activity[]
  pack: PackState
  /** Cuántos han marcado sus días en «¿Cuándo podéis?». */
  datesMarked: number
  /** Votación de destino (si el grupo aún no ha decidido). */
  me: Profile
  destVotes: Map<string, string[]>
  onVoteDest: (destId: string) => void
  onTrip: (patch: Partial<Trip>) => void
  /** Abre el asistente en un paso (destino, alojamiento…). */
  onEdit: (s: Step) => void
  /** Cambia de sección del viaje. */
  go: (s: Section) => void
  /** Abre el resumen para compartir (al terminar el viaje). */
  onWrapped: () => void
}

/**
 * Resumen del viaje: cuánto falta, qué queda por hacer (cada paso lleva a su sitio)
 * y tarjetas con lo práctico, el alojamiento, la casa 3D y la ruta.
 */
export default function Summary({ room, activities, pack, datesMarked, me, destVotes, onVoteDest, onTrip, onEdit, go, onWrapped }: Props) {
  const { t, lang } = useI18n()
  const { invite } = useInvite(room)
  const { trip } = room
  const steps = nextSteps(room, activities, pack)
  const doneCount = steps.filter((s) => s.done).length
  const when = tripPhase(trip.start, trip.end)
  const [preview, setPreview] = useState(false)
  const hasPlans = activities.some((a) => a.day !== undefined)

  const open: Record<StepId, () => void> = {
    dest: () => onEdit('destination'), invite, stay: () => onEdit('stay'), plans: () => go('plan'), pack: () => go('pack'),
  }
  const detail = (s: NextStep) => {
    if (s.id === 'dest' && !s.done && trip.candidates?.length) return `${trip.candidates.length} ${t('destInVote')}`
    if (!s.done) return t(STEP_TODO[s.id])
    if (s.id === 'dest') return `${trip.destination?.flag} ${trip.destination?.city}`
    if (s.id === 'invite') return `${s.count} ${t('inGroup')}`
    if (s.id === 'stay') return trip.stay ? stayTitle(trip.stay, trip.customStay, lang) : ''
    if (s.id === 'plans') return `${s.count} ${t('ns_plans_done')}`
    return `${s.count}/${s.total} ${t('ns_pack_done')}`
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-5">
          {/* Cuenta atrás: lo primero que quiere saber todo el grupo. */}
          <div className="dark flex items-center gap-4 rounded-3xl bg-[#1f1a17]! p-5">
            <p className="font-display text-5xl leading-none font-semibold text-ink">
              {when.phase === 'before' ? when.left : when.phase === 'during' ? when.day : '✓'}
            </p>
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {when.phase === 'before' ? t(when.left === 1 ? 'dayToGo' : 'daysToGo')
                  : when.phase === 'during' ? `${t('onTrip')} · ${t('dayN')} ${when.day}/${when.total}` : t('tripOver')}
              </p>
              <p className="truncate text-sm text-ink-3">
                {trip.airport}{trip.destination?.iata ? ` → ${trip.destination.iata}` : trip.destination ? ` → ${trip.destination.city}` : ''}
              </p>
            </div>
          </div>

          {when.phase === 'after' && (
            <button type="button" onClick={onWrapped} className="flex w-full items-center gap-3 rounded-3xl bg-[#b07d52] p-5 text-left text-white shadow-md transition hover:brightness-105">
              <Sparkles className="h-7 w-7 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold">{t('st_wrapped')}</span>
                <span className="block text-sm text-white/85">{t('st_wrappedText')}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0" />
            </button>
          )}
          {!trip.destination && (trip.candidates?.length ?? 0) > 0 && (
            <DestinationVote room={room} me={me} votes={destVotes} onVote={onVoteDest}
              onDecide={(destination) => onTrip({ destination, candidates: undefined })} />
          )}
          {/* Modo «Hoy viajamos»: durante el viaje lo primero es el día de hoy; antes, se puede ver cómo será. */}
          {when.phase === 'during' && <TodayCard trip={trip} activities={activities} day={when.day - 1} go={go} />}
          {when.phase === 'before' && hasPlans && (preview
            ? <TodayCard trip={trip} activities={activities} day={0} preview go={go} />
            : (
              <button type="button" onClick={() => setPreview(true)} className="flex w-full items-center gap-2 rounded-2xl border border-dashed border-ink/15 p-3 text-sm text-ink-2 hover:bg-ink/5">
                <Eye className="h-4 w-4 text-accent" /> {t('previewToday')}
              </button>
            ))}

          <GlassCard className="p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-xl font-semibold text-ink">{t('whatsLeft')}</h2>
              <span className="text-sm text-ink-3">{doneCount} {t('of')} {steps.length} {t('doneWord')}</span>
            </div>
            <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-inset">
              <div className="h-full rounded-full bg-nest-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
            </div>
            <ul>
              {steps.map((s) => (
                <li key={s.id} className="border-t border-line first:border-0">
                  <button type="button" onClick={open[s.id]} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                    <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full border-2',
                      s.done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-ink/20')}>
                      {s.done && <Check className="h-4 w-4" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cx('block font-medium', s.done ? 'text-ink-3' : 'text-ink')}>{t(STEP_TEXT[s.id])}</span>
                      <span className="block truncate text-sm text-ink-3">{detail(s)}</span>
                    </span>
                    {!s.done && <ChevronRight className="h-5 w-5 shrink-0 text-ink-4" />}
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>

        <div className="space-y-5">
          <TripInfo trip={trip} countdown={false} />
          {when.phase === 'before' && (
            <button type="button" onClick={() => go('dates')} className="glass flex w-full items-center gap-3 rounded-2xl p-4 text-left transition hover:shadow-md">
              <CalendarHeart className="h-6 w-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{t('commonDates')}</span>
                <span className="block text-sm text-ink-3">{datesMarked ? `${datesMarked}/${room.members.length} ${t('haveMarked')}` : t('commonDatesCta')}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink-4" />
            </button>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => onEdit('stay')} className="glass col-span-2 flex min-h-28 flex-col gap-1.5 rounded-2xl p-4 text-left transition hover:shadow-md">
              <BedDouble className="h-5 w-5 text-accent" />
              <span className="text-xs font-medium tracking-wide text-ink-3 uppercase">{t('whereSleep')}</span>
              <span className="line-clamp-2 font-semibold text-ink">{trip.stay ? stayTitle(trip.stay, trip.customStay, lang) : t('notChosen')}</span>
            </button>
          </div>
          {trip.destination && <div id="trip-route" className="scroll-mt-24"><RouteCard trip={trip} mode={room.mode} className="aspect-[4/3] w-full" /></div>}
        </div>
      </div>
    </div>
  )
}
