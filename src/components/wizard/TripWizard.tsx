import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { STAY_FOR_MODE } from '../../data/stays'
import { cx } from '../../lib/cx'
import { useI18n, type TKey } from '../../lib/i18n'
import type { Room, Trip, TripMode } from '../../lib/rooms'
import { Button } from '../ui'
import BasicsStep from './BasicsStep'
import DestinationStep from './DestinationStep'
import StayStep from './StayStep'

export type Step = 'basics' | 'destination' | 'stay'
const STEPS: Step[] = ['basics', 'destination', 'stay']
const TITLES: Record<Step, TKey> = { basics: 'stepBasics', destination: 'stepDestination', stay: 'stepStay' }

interface Props {
  room: Room
  initial?: Step
  onTrip: (patch: Partial<Trip>) => void
  onMode: (m: TripMode) => void
  onDone: () => void
}

/**
 * Asistente de 3 pasos para crear o editar el viaje.
 * En móvil los botones quedan fijos abajo, al alcance del pulgar.
 */
export default function TripWizard({ room, initial = 'basics', onTrip, onMode, onDone }: Props) {
  const { t } = useI18n()
  const [step, setStep] = useState<Step>(initial)
  const i = STEPS.indexOf(step)
  const canNext = step !== 'destination' || !!room.trip.destination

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
      <ol className="mb-5 flex items-center gap-2">
        {STEPS.map((s, n) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <button type="button" onClick={() => (n < i || canNext) && setStep(s)}
              className={cx('flex items-center gap-2 text-sm', n <= i ? 'text-white' : 'text-slate-500')}>
              <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold',
                n < i ? 'bg-emerald-500 text-slate-950' : n === i ? 'bg-nest-500 text-white' : 'bg-white/10')}>
                {n < i ? <Check className="h-4 w-4" /> : n + 1}
              </span>
              <span className={cx('hidden sm:inline', n === i && 'font-semibold')}>{t(TITLES[s])}</span>
            </button>
            {n < STEPS.length - 1 && <span className="h-px flex-1 bg-white/10" />}
          </li>
        ))}
      </ol>
      <h2 className="mb-4 text-xl font-bold text-white sm:hidden">{t(TITLES[step])}</h2>

      {step === 'basics' && <BasicsStep room={room} onTrip={onTrip} onMode={onMode} />}
      {step === 'destination' && <DestinationStep room={room} onTrip={onTrip} />}
      {step === 'stay' && <StayStep room={room} onTrip={onTrip} />}

      <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-white/10 bg-slate-950/80 p-4 backdrop-blur-lg sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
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
