import { lazy } from 'react'
import { Clock, Plane } from 'lucide-react'
import { airportByIata } from '../../data/airports'
import { baseFlight, euros, MODE_FACTOR } from '../../lib/budget'
import { distanceKm, flightHours } from '../../lib/geo'
import { useI18n } from '../../lib/i18n'
import type { Trip, TripMode } from '../../lib/rooms'
import Panel3D from '../Panel3D'

const Globe = lazy(() => import('../../three/globe/Globe'))

/** Globo 3D con la ruta aeropuerto → destino y los datos clave del vuelo superpuestos. */
export default function RouteCard({ trip, mode, className }: { trip: Trip; mode: TripMode; className?: string }) {
  const { t, lang } = useI18n()
  const origin = airportByIata(trip.airport)
  const dest = trip.destination
  const to = dest?.lat !== undefined && dest.lon !== undefined
    ? { lat: dest.lat, lon: dest.lon }
    : undefined
  const km = to ? Math.round(distanceKm(origin, to)) : 0
  const hours = flightHours(km)
  const h = Math.floor(hours)
  const min = Math.round((hours - h) * 6) * 10

  return (
    <Panel3D className={className}>
      <Globe from={origin} to={to} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 pt-10">
        <p className="flex items-center gap-1.5 truncate font-semibold text-white">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky-400" /> {origin.city}
          <Plane className="mx-0.5 h-4 w-4 shrink-0 text-amber-300" />
          {dest && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-yellow-400" />} {dest?.city ?? '—'}
        </p>
        {to && (
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-300">
            <span>{km.toLocaleString(lang)} km</span>·
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> ~{h} h {min ? `${min} min` : ''}</span>·
            <span>{t('flightFrom')} {euros(Math.round(baseFlight(dest!, trip.airport) * MODE_FACTOR[mode].travel), lang)}</span>
          </p>
        )}
      </div>
    </Panel3D>
  )
}
