import { useState } from 'react'
import { ChevronRight, Plane, Users } from 'lucide-react'
import { cx } from '../../lib/cx'
import { localCity } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import { usePlacePhoto } from '../../lib/photos'
import { flagTheme } from '../../lib/theme'
import { displayName, type RecentTrip } from '../../lib/rooms'
import { tripPhase } from '../../lib/tripInfo'
import { useTripDates } from '../../lib/useTripDates'

/**
 * Tarjeta de un viaje en «Tus viajes».
 * `big` es el próximo viaje: foto grande, cuenta atrás y grupo; `row` es una fila compacta para el resto.
 */
export default function TripCard({ trip: saved, big = false }: { trip: RecentTrip; big?: boolean }) {
  const { t, lang } = useI18n()
  // La ciudad se guardó en el idioma de quien abrió el viaje la última vez: se enseña en el tuyo.
  const trip = saved.city ? { ...saved, city: localCity(saved.city, lang) } : saved
  const dates = useTripDates()
  const photo = usePlacePhoto(trip.city, trip.cover, trip.destId)
  const name = displayName(trip.name, trip.code, trip.city, t('newTrip'))
  const when = trip.start && trip.end ? tripPhase(trip.start, trip.end) : null
  const badge = !when ? null
    : when.phase === 'before' ? (when.left === 1 ? t('tomorrow') : `${t('countdown')} ${when.left} ${t('days')}`)
      : when.phase === 'during' ? `${t('onTrip')} · ${t('dayN')} ${when.day}/${when.total}` : null
  const href = `#/sala/${trip.code}`
  // Si no hay foto o no carga, la bandera sobre un degradado con sus colores (nunca un hueco en blanco).
  const [broken, setBroken] = useState(false)
  const flagColors = flagTheme(trip.flag)
  const thumb = (cls: string) => photo && !broken
    ? <img src={photo} alt="" loading="lazy" className={cx('object-cover', cls)} onError={() => setBroken(true)} />
    : (
      <div className={cx('grid place-items-center bg-inset', cls)} aria-hidden="true"
        style={flagColors && { background: `linear-gradient(135deg, ${flagColors.accent}40, ${flagColors.alt}55)` }}>
        {trip.flag ?? <Plane className="h-6 w-6 text-ink-4" />}
      </div>
    )

  if (!big) {
    return (
      <a href={href} className="flex items-center gap-3 rounded-2xl bg-surface p-2.5 pr-4 shadow-sm transition hover:shadow-md">
        {thumb('h-14 w-14 shrink-0 rounded-xl text-3xl')}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{name}</p>
          <p className="truncate text-sm text-ink-3">{trip.flag} {trip.city ?? ''}{trip.city ? ' · ' : ''}{dates(trip)}</p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-ink-4" />
      </a>
    )
  }

  return (
    <a href={href} className="block overflow-hidden rounded-3xl bg-surface shadow-sm transition hover:shadow-md">
      <div className="relative">
        {thumb('h-48 w-full text-7xl sm:h-60')}
        {badge && (
          <span className="absolute top-3 left-3 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink shadow-sm">{badge}</span>
        )}
      </div>
      <div className="flex items-end justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate font-display text-2xl font-semibold text-ink">{name}</p>
          <p className="truncate text-sm text-ink-3">{trip.flag} {trip.city ?? t('noDestination')} · {dates(trip)}</p>
        </div>
        {!!trip.people && (
          <span className="flex shrink-0 items-center gap-1 text-sm text-ink-3"><Users className="h-4 w-4" /> {trip.people}</span>
        )}
      </div>
    </a>
  )
}
