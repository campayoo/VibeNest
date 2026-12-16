import { Check, Share2 } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { displayName, tripPlace, type Room } from '../../lib/rooms'
import { useTripDates } from '../../lib/useTripDates'
import { useInvite } from './useInvite'

/**
 * Cabecera de las secciones del viaje (Plan, Dinero, Maleta): de qué viaje se trata, el título de la
 * sección y compartir (para invitar desde donde estés). Así nunca se pierde el contexto al salir de la casa.
 * El grupo no se repite aquí: ya se ve en la casa y en cada parte donde importa (gastos, maleta compartida).
 */
export default function TripStrip({ room, title }: { room: Room; title: string }) {
  const { t } = useI18n()
  const dates = useTripDates()
  const { invite, copied } = useInvite(room)
  const dest = room.trip.destination
  return (
    <div className="flex items-end gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-ink-3">
          {dest ? `${dest.flag} ` : ''}{displayName(room.name, room.code, tripPlace(room.trip), t('newTrip'))} · {dates(room.trip)}
        </p>
        <h1 className="text-3xl font-semibold text-ink">{title}</h1>
      </div>
      <button type="button" onClick={() => void invite()} aria-label={t('copyLink')} title={copied ? t('copied') : t('copyLink')}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-sm ring-1 ring-line transition hover:bg-inset">
        {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      </button>
    </div>
  )
}
