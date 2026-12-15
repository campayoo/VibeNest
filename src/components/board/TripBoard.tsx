import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Share2, X } from 'lucide-react'
import { stayTitle } from '../../data/stays'
import { bySlot, tripCalendar, type Activity } from '../../lib/activities'
import type { Expense } from '../../lib/expenses'
import { mediaUrl, type Photo } from '../../lib/album'
import { euros, estimateTrip } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n, type TKey } from '../../lib/i18n'
import { nextSteps, type StepId } from '../../lib/nextSteps'
import { packProgress } from '../../lib/packing'
import { usePlacePhoto } from '../../lib/photos'
import { tripPlace, type Room } from '../../lib/rooms'
import type { PackState } from '../../lib/tripDoc'
import { tripPhase } from '../../lib/tripInfo'
import { useTripDates } from '../../lib/useTripDates'
import { Avatar } from '../ui'
import { useInvite } from '../trip/useInvite'
import StorySheet from './StorySheet'

/** A dónde lleva cada nota del tablero al tocarla. */
export type BoardTarget = 'plan' | 'money' | 'pack' | 'dates' | 'stay' | 'route' | 'dest' | 'album'

const STEP_TEXT: Record<StepId, TKey> = { dest: 'ns_dest', invite: 'ns_invite', stay: 'ns_stay', plans: 'ns_plans', pack: 'ns_pack' }
const WEEKDAY = { es: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }

interface Props {
  room: Room
  activities: Activity[]
  expenses: Expense[]
  /** Fotos del álbum: las colgadas salen como polaroids. */
  photos: Photo[]
  pack: PackState
  /** Abre la parte del viaje de una nota (el equipo invita directamente). */
  onOpen: (t: BoardTarget) => void
  onClose: () => void
}

/** Línea de hilo rojo entre el objetivo y una nota, en coordenadas del tablero. */
interface Thread { id: string; d: string; delay: number }

/**
 * Tablero del viaje: un corcho con el objetivo (el destino) en el centro y, clavados alrededor, el equipo,
 * cuándo, el presupuesto, dónde dormir, la ruta, el plan de cada día y lo que falta, unidos con hilo rojo.
 * Entra con una animación (acercamiento al corcho, notas que caen y se clavan, hilos que se tensan)
 * y cada nota abre su parte del viaje.
 */
export default function TripBoard({ room, activities, expenses, photos, pack, onOpen, onClose }: Props) {
  const { t, lang } = useI18n()
  const dates = useTripDates()
  const { invite } = useInvite(room)
  const { trip, members } = room
  const dest = trip.destination
  const photo = usePlacePhoto(dest?.city, trip.cover, dest?.id)
  const cost = estimateTrip(trip, room.mode)
  const phase = tripPhase(trip.start, trip.end)
  const packed = packProgress(trip, pack)
  const steps = nextSteps(room, activities, pack)
  const [story, setStory] = useState(false)
  const days = tripCalendar(trip).slice(0, 4).map((day, i) => ({
    label: `${WEEKDAY[lang][day.date.getDay()]} ${day.date.getDate()}`,
    acts: activities.filter((a) => a.day === i).sort(bySlot).slice(0, 3),
  }))

  // Hilos: se calculan midiendo dónde han quedado las notas (cambian con el tamaño de pantalla).
  const boardRef = useRef<HTMLDivElement>(null)
  const [threads, setThreads] = useState<Thread[]>([])
  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return
    const measure = () => {
      const origin = board.getBoundingClientRect()
      const pin = (el: Element, bottom = false) => {
        const r = el.getBoundingClientRect()
        return [r.left - origin.left + r.width / 2, (bottom ? r.bottom - 6 : r.top + 2) - origin.top] as const
      }
      const target = board.querySelector('[data-target]')
      if (!target) return
      // Los hilos salen de una chincheta al pie de la foto del objetivo.
      const [x0, y0] = pin(target, true)
      setThreads([...board.querySelectorAll('[data-thread]')].map((el, i) => {
        const [x1, y1] = pin(el)
        // El hilo cuelga un poco: curva con el punto de control por debajo de la recta.
        const sag = Math.min(60, Math.hypot(x1 - x0, y1 - y0) * 0.12)
        return { id: (el as HTMLElement).dataset.thread!, d: `M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag} ${x1},${y1}`, delay: 0.9 + i * 0.12 }
      }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(board)
    // Mientras entra el corcho y caen las notas todo está escalado y movido: se vuelve a medir al terminar.
    board.addEventListener('animationend', measure)
    return () => {
      ro.disconnect()
      board.removeEventListener('animationend', measure)
    }
  }, [activities.length, members.length, photos.length])

  /** Nota clavada: `n` marca su turno al caer (el objetivo primero). */
  const note = (n: number, target: BoardTarget | 'invite', rot: number, className: string, children: ReactNode, thread = true) => (
    <button type="button" onClick={() => (target === 'invite' ? void invite() : onOpen(target))} data-thread={thread ? `${target}${n}` : undefined}
      className={cx('board-note relative text-left transition hover:z-10 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-white', className)}
      style={{ '--r': `${rot}deg`, animationDelay: `${0.35 + n * 0.09}s` } as CSSProperties}>
      <span className="board-pin" aria-hidden="true" />
      {children}
    </button>
  )
  const card = (label: TKey, value: ReactNode, sub?: ReactNode) => (
    <>
      <span className="block border-b-2 border-rose-400/70 pb-1 font-mono text-[11px] tracking-[.18em] text-stone-500 uppercase">{t(label)}</span>
      <span className="mt-1.5 block font-display text-xl leading-tight font-semibold text-stone-900">{value}</span>
      {sub && <span className="mt-0.5 block text-xs text-stone-600">{sub}</span>}
    </>
  )

  // Portal al <body>: el tablero tapa toda la app (también la barra inferior).
  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={t('tb_title')}>
      <div className="mx-auto max-w-5xl px-3 pt-3 pb-10 sm:px-6 sm:pt-6">
        <div className="mb-3 flex items-center justify-between text-white">
          <p className="font-mono text-xs tracking-[.25em] uppercase opacity-80">{t('tb_title')} · {tripPlace(trip) ?? room.name}</p>
          <span className="flex gap-2">
            <button type="button" onClick={() => setStory(true)} className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-white/90">
              <Share2 className="h-4 w-4" /> {t('st_share')}
            </button>
            <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label={t('done')}>
              <X className="h-5 w-5" />
            </button>
          </span>
        </div>

        <div ref={boardRef} className="board-cork relative rounded-[28px] p-4 pt-6 sm:p-8">
          <svg className="pointer-events-none absolute inset-0 z-[3] h-full w-full overflow-visible" aria-hidden="true">
            {threads.map((th) => (
              <path key={th.id} d={th.d} pathLength={1} className="board-thread" style={{ animationDelay: `${th.delay}s` }} />
            ))}
          </svg>

          <div className="relative z-[2] grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-9">
            {/* Objetivo: foto del destino tipo polaroid con sello. */}
            <div className="col-span-2 flex justify-center sm:col-start-2 sm:row-span-2 sm:items-center">
              <div data-target className="w-full max-w-[17rem]">
                {note(0, 'dest', -2, 'w-full bg-white p-2.5 pb-3 shadow-xl', (
                  <>
                    <span className="block aspect-[4/3] overflow-hidden bg-stone-300 bg-cover bg-center" style={photo ? { backgroundImage: `url('${photo}')` } : undefined}>
                      {!photo && <span className="grid h-full place-items-center text-6xl">{dest?.flag ?? '🌍'}</span>}
                    </span>
                    <span className="mt-2 block text-center font-display text-2xl font-semibold text-stone-900">{dest ? `${dest.flag} ${dest.city}` : t('ns_dest')}</span>
                    <span className="board-stamp" aria-hidden="true">{t('tb_target')}</span>
                    <span className="board-pin top-auto! -bottom-2" aria-hidden="true" />
                  </>
                ), false)}
              </div>
            </div>

            {note(1, 'invite', 3, 'bg-white p-3 pb-2 shadow-lg', (
              <>
                <span className="flex flex-wrap gap-1.5 bg-stone-100 p-2">
                  {members.slice(0, 8).map((m) => <Avatar key={m.id} {...m} size={34} />)}
                </span>
                <span className="mt-1.5 block text-center font-mono text-xs tracking-widest text-stone-700 uppercase">{t('tb_team')} · {members.length}/{trip.travelers}</span>
              </>
            ))}
            {note(2, 'dates', -3, 'board-index p-3 shadow-lg', card('tb_when', dates(trip),
              phase.phase === 'before' ? `${phase.left} ${t(phase.left === 1 ? 'dayToGo' : 'daysToGo')}` : phase.phase === 'during' ? t('onTrip') : t('tripOver')))}
            {note(3, 'money', 2, 'board-index p-3 shadow-lg', card('tb_budget', cost ? `≈ ${euros(cost.perPerson, lang)}` : '—', t('perPerson')))}
            {note(4, 'stay', -1.5, 'board-index p-3 shadow-lg', card('tb_base', trip.stay ? stayTitle(trip.stay, trip.customStay, lang) : '?', trip.stay ? undefined : t('ns_stay')))}
            {note(5, 'route', 2.5, 'board-index p-3 shadow-lg', card('tb_route', `${trip.airport} → ${dest?.iata ?? dest?.city ?? '?'}`, `${trip.travelers} ${t('people')}`))}
            {note(6, 'pack', -2.5, 'board-index p-3 shadow-lg', card('tb_pack', `${packed.done}/${packed.total}`, t('ns_pack')))}

            {days.map((day, i) => note(7 + i, 'plan', i % 2 ? 2 : -2, 'board-sticky min-h-32 p-3 shadow-lg', (
              <>
                <span className="block font-mono text-[11px] tracking-[.18em] text-stone-600 uppercase">{day.label}</span>
                {day.acts.length
                  ? day.acts.map((a) => <span key={a.id} className="mt-1 block text-sm leading-snug font-medium text-stone-900">· {a.title}</span>)
                  : <span className="mt-1 block text-sm text-stone-600 italic">{t('tb_free')}</span>}
              </>
            )))}

            {photos.filter((p) => p.pinned && p.type === 'image').slice(0, 6).map((p, i) => note(12 + i, 'album', i % 2 ? 3 : -3, 'bg-white p-2 pb-1 shadow-lg', (
              <>
                <img src={mediaUrl(p.path)} alt={p.caption ?? ''} className="block aspect-square w-full object-cover" />
                <span className="block truncate py-1 text-center font-display text-sm text-stone-800 italic">{p.caption ?? ''}</span>
              </>
            ), false))}

            {/* Lo que falta: hoja con lo hecho tachado en rojo. */}
            <div className="col-span-2">
              {note(11, 'plan', 1, 'board-paper w-full p-4 shadow-lg', (
                <>
                  <span className="block font-mono text-[11px] tracking-[.18em] text-stone-500 uppercase">{t('tb_left')}</span>
                  {steps.map((s) => (
                    <span key={s.id} className={cx('mt-1.5 block font-display text-lg leading-snug', s.done ? 'board-done text-stone-500' : 'text-stone-900')}>
                      {t(STEP_TEXT[s.id])}
                    </span>
                  ))}
                </>
              ), false)}
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-white/70">{t('tb_hint')}</p>
        {story && <StorySheet room={room} activities={activities} expenses={expenses} kind={phase.phase === 'after' ? 'wrapped' : 'plan'} onClose={() => setStory(false)} />}
      </div>
    </div>,
    document.body,
  )
}
