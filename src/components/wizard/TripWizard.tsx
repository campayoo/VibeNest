import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { STAY_FOR_MODE } from '../../data/stays'
import { cx } from '../../lib/cx'
import { useI18n, type TKey } from '../../lib/i18n'
import type { Room, Trip, TripMode } from '../../lib/rooms'
import { Button } from '../ui'
import BasicsStep, { type BasicsPart } from './BasicsStep'
import DestinationStep from './DestinationStep'
import StayStep from './StayStep'

/** Pantallas del asistente: a dónde, cuándo y cuántos (al crear) y cada dato por separado (al editar desde Ajustes). */
export type Step = BasicsPart | 'destination' | 'stay'
/**
 * Crear un viaje son solo dos pantallas: a dónde y cuándo/cuántos. Lo demás (gustos, estilo, alojamiento) sale
 * con valores razonables y se cambia luego en Ajustes: así en unos segundos ya estás viendo la casa de tu destino.
 */
const CREATE: Step[] = ['destination', 'details']
const QUESTION: Record<Step, TKey> = {
  details: 'q_details', kind: 'q_kind', when: 'q_when', who: 'q_who', likes: 'q_likes', destination: 'q_destination', stay: 'q_stay',
}
const isBasics = (s: Step): s is BasicsPart => s !== 'destination' && s !== 'stay'

interface Props {
  room: Room
  /** true al crear el viaje (dos pantallas seguidas); si no, se edita solo `initial`. */
  create?: boolean
  initial?: Step
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
  onDone: () => void
}

/**
 * Asistente para crear el viaje (dos pantallas) o cambiar un dato suelto.
 * Mientras está abierto no se ve la barra del viaje (aún no hay nada a donde ir), así que los botones van abajo del todo.
 * Los botones flotan siempre a la vista (abajo en móvil, abajo a la derecha en PC): en listas largas como la de destinos
 * no hace falta bajar hasta el final para seguir, y la barra recuerda qué has elegido.
 */
export default function TripWizard({ room, create = false, initial = 'destination', onTrip, onMode, onDone }: Props) {
  const { t } = useI18n()
  const STEPS = create ? CREATE : [initial]
  const [step, setStep] = useState<Step>(STEPS[0])
  const i = STEPS.indexOf(step)
  const votes = room.trip.candidates?.length ?? 0
  const canNext = step !== 'destination' || !!room.trip.destination || votes >= 2
  // Lo elegido en el paso de destino, para verlo junto al botón sin volver a buscarlo en la lista.
  const picked = step !== 'destination' ? null
    : votes > 0 ? `${t('inVote')}: ${votes}`
    : room.trip.destination ? `${room.trip.destination.flag} ${room.trip.destination.city}` : null

  const next = () => {
    if (i < STEPS.length - 1) {
      setStep(STEPS[i + 1])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!room.trip.stay) onTrip({ stay: STAY_FOR_MODE[room.mode] })
    onDone()
  }

  return (
    <div className="pb-32">
      <div className="mb-6 flex items-center gap-3">
        <div className={cx('flex flex-1 gap-1.5', !create && 'invisible')} aria-label={`${i + 1}/${STEPS.length}`}>
          {STEPS.map((s, n) => (
            <button key={s} type="button" aria-label={t(QUESTION[s])} onClick={() => (n < i || canNext) && setStep(s)}
              className={cx('h-1.5 flex-1 rounded-full transition', n < i ? 'bg-nest-500' : n === i ? 'bg-nest-400' : 'bg-ink/10')} />
          ))}
        </div>
        {room.trip.destination && (
          <button type="button" onClick={onDone} className="flex items-center gap-1 text-sm font-medium text-accent">
            <Check className="h-4 w-4" /> {t('done')}
          </button>
        )}
      </div>
      {create && <p className="mb-1 text-sm text-ink-3">{i + 1}/{STEPS.length}</p>}
      <h2 className="mb-5 font-display text-3xl font-semibold text-ink">{t(QUESTION[step])}</h2>

      {isBasics(step) && <BasicsStep room={room} part={step} onTrip={onTrip} onMode={onMode} />}
      {step === 'destination' && <DestinationStep room={room} onTrip={onTrip} />}
      {step === 'stay' && <StayStep room={room} onTrip={onTrip} />}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-page/90 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:inset-x-auto sm:right-6 sm:bottom-6 sm:pb-2 sm:rounded-2xl sm:border sm:border-line sm:bg-surface/95 sm:p-2 sm:shadow-xl sm:shadow-ink/10">
        {picked && <p className="mb-2 truncate text-center text-sm font-medium text-ink sm:hidden">{picked}</p>}
        <div className="flex items-center gap-3 sm:gap-2">
          {picked && <span className="hidden max-w-48 truncate px-2 text-sm font-medium text-ink sm:block">{picked}</span>}
          {i > 0 && (
            <Button variant="ghost" onClick={() => setStep(STEPS[i - 1])} className="flex-1 sm:flex-none">
              <ArrowLeft className="h-4 w-4" /> <span className="sm:sr-only">{t('prev')}</span>
            </Button>
          )}
          <Button onClick={next} disabled={!canNext} className="flex-[2] sm:flex-none sm:px-6">
            {!create ? t('done') : i === STEPS.length - 1 ? t('finish') : t('next')} {create && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
