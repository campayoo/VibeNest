import { CalendarHeart, Check, ChevronRight, Images, Share2 } from 'lucide-react'
import { stayTitle } from '../../data/stays'
import type { Activity } from '../../lib/activities'
import { useI18n, type TKey } from '../../lib/i18n'
import { nextSteps, type NextStep, type StepId } from '../../lib/nextSteps'
import type { Profile, Room, Trip } from '../../lib/rooms'
import type { PackState } from '../../lib/tripDoc'
import { tripPhase, useWeather } from '../../lib/tripInfo'
import { Ticket } from '../paper'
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
  /** Abre la story para compartir: «Nos vamos» antes del viaje, el resumen al volver. */
  onStory: (kind: 'plan' | 'wrapped') => void
}

/**
 * Resumen del viaje: cuánto falta, qué queda por hacer (cada paso lleva a su sitio)
 * (el alojamiento incluido), lo práctico del destino, cuándo podéis ir y la ruta.
 */
export default function Summary({ room, activities, pack, datesMarked, me, destVotes, onVoteDest, onTrip, onEdit, go, onStory }: Props) {
  const { t, lang } = useI18n()
  const { invite } = useInvite(room)
  const { trip } = room
  const steps = nextSteps(room, activities, pack)
  const doneCount = steps.filter((s) => s.done).length
  const when = tripPhase(trip.start, trip.end)
  const wx = useWeather(trip.destination?.lat, trip.destination?.lon, trip.start, trip.end)
  const weather = wx === 'error' ? null : wx

  const open: Record<StepId, () => void> = {
    dest: () => onEdit('destination'), invite: () => void invite(), stay: () => onEdit('stay'), plans: () => go('plan'), pack: () => go('pack'),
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
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-5">
          {/* Cuenta atrás como billete de avión: lo primero que quiere saber todo el grupo; en el talón, el tiempo. */}
          <Ticket stub={weather && (
            <p className="leading-tight">
              <span className="block text-[10px] tracking-wider text-white/55 uppercase">{t(weather.kind === 'forecast' ? 'forecast' : 'typicalWeather')}</span>
              <span className="mt-1 block font-display text-2xl font-semibold">{weather.max}°</span>
              <span className="block text-xs text-white/60">{weather.min}° · {weather.rainyDays ? `${weather.rainyDays} ${t('rainyDays')}` : t('noRain')}</span>
            </p>
          )}>
            <div className="flex items-center gap-4">
              <p className="font-display text-5xl leading-none font-semibold">
                {when.phase === 'before' ? when.left : when.phase === 'during' ? when.day : '✓'}
              </p>
              <div className="min-w-0">
                <p className="font-semibold">
                  {when.phase === 'before' ? t(when.left === 1 ? 'dayToGo' : 'daysToGo')
                    : when.phase === 'during' ? `${t('onTrip')} · ${t('dayN')} ${when.day}/${when.total}` : t('tripOver')}
                </p>
                <p className="truncate font-mono text-sm tracking-wide text-white/60">
                  {trip.airport}{trip.destination?.iata ? ` → ${trip.destination.iata}` : trip.destination ? ` → ${trip.destination.city}` : ''}
                </p>
              </div>
            </div>
          </Ticket>
          {/* Con destino y antes de salir: anunciarlo en stories («Nos vamos»). Cada story es una invitación a VibeNest. */}
          {when.phase === 'before' && trip.destination && (
            <button type="button" onClick={() => onStory('plan')}
              className="-mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-2 text-sm font-medium text-accent transition hover:bg-accent/5">
              <Share2 className="h-4 w-4" /> {t('st_going')}
            </button>
          )}

          {when.phase === 'after' && (
            <button type="button" onClick={() => onStory('wrapped')} className="flex w-full items-center gap-3 rounded-3xl bg-[#b07d52] p-5 text-left text-white shadow-md transition hover:brightness-105">
              <Images className="h-7 w-7 shrink-0" />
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
          {/* Modo «Hoy viajamos»: durante el viaje lo primero es el día de hoy. */}
          {when.phase === 'during' && <TodayCard trip={trip} activities={activities} day={when.day - 1} go={go} />}
          <GlassCard className="p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-xl font-semibold text-ink">{t('whatsLeft')}</h2>
              <span className="text-sm text-ink-3">{doneCount} {t('of')} {steps.length} {t('doneWord')}</span>
            </div>
            <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-inset">
              <div className="h-full rounded-full bg-nest-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
            </div>
            {/* Solo lo que queda por hacer, cada paso lleva a su sitio; lo hecho, resumido en una línea. */}
            <ul>
              {steps.filter((s) => !s.done).map((s) => (
                <li key={s.id} className="border-t border-line first:border-0">
                  <button type="button" onClick={open[s.id]} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                    <span className="h-7 w-7 shrink-0 rounded-full border-2 border-ink/20" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">{t(STEP_TEXT[s.id])}</span>
                      <span className="block truncate text-sm text-ink-3">{detail(s)}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-ink-4" />
                  </button>
                </li>
              ))}
            </ul>
            {doneCount > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line pt-3">
                {steps.filter((s) => s.done).map((s) => (
                  <button key={s.id} type="button" onClick={open[s.id]} title={detail(s)}
                    className="flex items-center gap-1 rounded-full bg-inset px-2.5 py-1 text-xs text-ink-2 transition hover:text-ink">
                    <Check className="h-3.5 w-3.5 text-accent" strokeWidth={3} /> {t(STEP_TEXT[s.id])}
                  </button>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        <div className="space-y-5">
          <TripInfo trip={trip} weather={false} />
          {/* Cuadrar fechas solo tiene sentido con grupo: a solas ya sabes cuándo puedes. */}
          {when.phase === 'before' && room.members.length > 1 && (
            <button type="button" onClick={() => go('dates')} className="glass flex w-full items-center gap-3 rounded-2xl p-4 text-left transition hover:shadow-md">
              <CalendarHeart className="h-6 w-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{t('commonDates')}</span>
                <span className="block text-sm text-ink-3">{datesMarked ? `${datesMarked}/${room.members.length} ${t('haveMarked')}` : t('commonDatesCta')}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink-4" />
            </button>
          )}
          {trip.destination && <div id="trip-route" className="scroll-mt-24"><RouteCard trip={trip} mode={room.mode} className="aspect-[4/3] w-full" /></div>}
        </div>
      </div>
    </div>
  )
}
