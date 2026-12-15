import { lazy, useMemo } from 'react'
import { Clock, Plane } from 'lucide-react'
import { airportByIata } from '../../data/airports'
import { estimateTrip, euros } from '../../lib/budget'
import { distanceKm, flightHours, type LatLon } from '../../lib/geo'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { itinerary, type Trip, type TripMode } from '../../lib/rooms'
import Panel3D from '../Panel3D'

const Globe = lazy(() => import('../../three/globe/Globe'))

/** Globo 3D con la ruta aeropuerto → paradas y los datos clave del trayecto superpuestos. */
export default function RouteCard({ trip, mode, className }: { trip: Trip; mode: TripMode; className?: string }) {
  const { t, lang } = useI18n()
  const origin = airportByIata(trip.airport)
  const legs = itinerary(trip).legs.filter((l) => l.dest.lat !== undefined && l.dest.lon !== undefined)
  const key = [origin.iata, ...legs.map((l) => `${l.dest.lat},${l.dest.lon}`)].join('|')
  // Misma referencia mientras no cambie la ruta, para no recalcular los arcos en cada render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const points: LatLon[] = useMemo(() => [origin, ...legs.map((l) => ({ lat: l.dest.lat!, lon: l.dest.lon! }))], [key])

  // Distancia total (con la vuelta a casa en las rutas) y duración del primer vuelo.
  const hops = points.length > 2 ? [...points, origin] : points
  const km = Math.round(hops.slice(1).reduce((a, p, i) => a + distanceKm(hops[i], p), 0))
  const hours = flightHours(points[1] ? distanceKm(origin, points[1]) : 0)
  const h = Math.floor(hours)
  const min = Math.round((hours - h) * 6) * 10
  const travel = estimateTrip(trip, mode)?.breakdown.travel
  const cities = [origin.city, ...itinerary(trip).legs.map((l) => l.dest.city)]

  // El globo va siempre sobre fondo «espacio» oscuro, también en modo claro.
  return (
    <Panel3D className={cx('dark bg-[#0d1024]!', className)}>
      <Globe points={points} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 pt-10">
        <p className="flex flex-wrap items-center gap-x-1.5 font-semibold text-ink">
          {cities.map((c, i) => (
            <span key={`${c}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <Plane className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />}
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? 'bg-sky-400' : 'bg-yellow-400'}`} /> {c}
            </span>
          ))}
          {cities.length === 1 && <span>— </span>}
        </p>
        {points.length > 1 && (
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-2">
            <span>{km.toLocaleString(lang)} km</span>·
            {points.length === 2 && <><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> ~{h} h {min ? `${min} min` : ''}</span>·</>}
            {travel !== undefined && <span>{t(points.length > 2 ? 'transportFrom' : 'flightFrom')} {euros(travel, lang)}</span>}
          </p>
        )}
      </div>
    </Panel3D>
  )
}
