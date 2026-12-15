/** Utilidades geográficas: distancia entre puntos y precio orientativo del vuelo. */

export interface LatLon {
  lat: number
  lon: number
}

const R = 6371 // radio terrestre (km)
const rad = (d: number) => (d * Math.PI) / 180

/** Distancia de círculo máximo (haversine) en km. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/**
 * Ida y vuelta por persona (€) en modo Equilibrado, según distancia.
 * Calibrado con tarifas típicas desde Madrid: Lisboa ≈ 75 €, París ≈ 125 €, Nueva York ≈ 570 €.
 */
export function flightCost(km: number): number {
  if (km < 150) return 25 // mismo aeropuerto o tren/bus cercano
  return Math.round(km <= 3000 ? 30 + km * 0.09 : 250 + km * 0.055)
}

/** Duración orientativa de un vuelo directo: crucero ~800 km/h + 30 min de despegue y aterrizaje. */
export const flightHours = (km: number) => km / 800 + 0.5
