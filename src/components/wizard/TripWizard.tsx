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

/** Una pregunta por pantalla: tipo de viaje, cuándo, quiénes, qué os apetece, a dónde y dónde dormís. */
export type Step = BasicsPart | 'destination' | 'stay'
const STEPS: Step[] = ['kind', 'when', 'who', 'likes', 'destination', 'stay']
const QUESTION: Record<Step, TKey> = {
  kind: 'q_kind', when: 'q_when', who: 'q_who', likes: 'q_likes', destination: 'q_destination', stay: 'q_stay',
}
const isBasics = (s: Step): s is BasicsPart => s !== 'destination' && s !== 'stay'

interface Props {
  room: Room
  initial?: Step
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
  onDone: () => void
}

/**
 * Asistente para crear o editar el viaje, con una sola pregunta en cada pantalla.
 * Al editar un viaje ya hecho se puede cerrar en cualquier momento. En móvil los botones quedan abajo, al alcance del pulgar.
 */
export default function TripWizard({ room, initial = 'kind', onTrip, onMode, onDone }: Props) {
  const { t } = useI18n()
  const [step, setStep] = useState<Step>(initial)
  const i = STEPS.indexOf(step)
  const canNext = step !== 'destination' || !!room.trip.destination || (room.trip.candidates?.length ?? 0) >= 2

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
    <div className="pb-28 sm:pb-0">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-label={`${i + 1}/${STEPS.length}`}>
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
      <p className="mb-1 text-sm text-ink-3">{i + 1}/{STEPS.length}</p>
      <h2 className="mb-5 font-display text-3xl font-semibold text-ink">{t(QUESTION[step])}</h2>

      {isBasics(step) && <BasicsStep room={room} part={step} onTrip={onTrip} onMode={onMode} />}
      {step === 'destination' && <DestinationStep room={room} onTrip={onTrip} />}
      {step === 'stay' && <StayStep room={room} onTrip={onTrip} />}

      <div className="fixed inset-x-0 bottom-(--navh) z-20 flex gap-3 border-t border-ink/10 bg-page/90 p-4 backdrop-blur-lg sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
        {i > 0 && (
          <Button variant="ghost" onClick={() => setStep(STEPS[i - 1])} className="flex-1 sm:flex-none">
            <ArrowLeft className="h-4 w-4" /> {t('prev')}
          </Button>
        )}
        <Button onClick={next} disabled={!canNext} className="flex-[2] sm:ml-auto sm:flex-none sm:px-8">
          {i === STEPS.length - 1 ? t('finish') : t('next')} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
