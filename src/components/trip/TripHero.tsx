import { ArrowLeft, Check, Settings2, Share2 } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { displayName, tripPlace, type Room } from '../../lib/rooms'
import { useTripDates } from '../../lib/useTripDates'
import { Avatar } from '../ui'
import { useInvite } from './useInvite'

const ROUND = 'grid h-11 w-11 place-items-center rounded-full bg-surface/90 text-ink shadow-sm backdrop-blur transition hover:bg-surface'

/**
 * Cabecera de un viaje: foto del destino con volver, compartir y ajustes; encima, nombre, fechas y grupo.
 * Con foto va en oscuro para que el texto se lea sobre la imagen.
 */
export default function TripHero({ room, photo, onSettings }: { room: Room; photo: string | null; onSettings: () => void }) {
  const { t } = useI18n()
  const dates = useTripDates()
  const { invite, copied } = useInvite(room)
  const dest = room.trip.destination
  const name = displayName(room.name, room.code, tripPlace(room.trip))

  return (
    <header className={cx('relative overflow-hidden rounded-3xl', photo ? 'dark bg-[#0d1024]!' : 'bg-surface shadow-sm')}>
      {photo && (
        <>
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
        </>
      )}
      <div className={cx('relative flex flex-col justify-between gap-6 p-4 sm:p-5', photo && 'min-h-56 sm:min-h-64')}>
        <div className="flex items-center justify-between">
          <a href="#/" className={ROUND} aria-label={t('allTrips')} title={t('allTrips')}><ArrowLeft className="h-5 w-5" /></a>
          <div className="flex gap-2">
            <button type="button" onClick={invite} className={ROUND} aria-label={t('copyLink')} title={copied ? t('copied') : t('copyLink')}>
              {copied ? <Check className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
            </button>
            <button type="button" onClick={onSettings} className={ROUND} aria-label={t('settings')} title={t('settings')}>
              <Settings2 className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-3xl font-semibold text-ink sm:text-4xl">{name}</h1>
            <p className="truncate text-sm text-ink-2">
              {dest ? `${dest.flag} ${dest.city} · ` : ''}{dates(room.trip)} · {room.trip.travelers} {t('people')}
            </p>
          </div>
          <span className="flex shrink-0 -space-x-2" title={t('members')}>
            {room.members.slice(0, 5).map((m) => <Avatar key={m.id} {...m} size={30} />)}
          </span>
        </div>
      </div>
    </header>
  )
}
