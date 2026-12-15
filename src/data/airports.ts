/** Aeropuertos de salida en España (los más usados). Madrid es el predeterminado. */
export interface Airport {
  iata: string
  city: string
  lat: number
  lon: number
}

export const AIRPORTS: Airport[] = [
  { iata: 'MAD', city: 'Madrid', lat: 40.49, lon: -3.57 },
  { iata: 'BCN', city: 'Barcelona', lat: 41.3, lon: 2.08 },
  { iata: 'AGP', city: 'Málaga', lat: 36.67, lon: -4.5 },
  { iata: 'PMI', city: 'Palma', lat: 39.55, lon: 2.74 },
  { iata: 'ALC', city: 'Alicante', lat: 38.28, lon: -0.56 },
  { iata: 'VLC', city: 'Valencia', lat: 39.49, lon: -0.48 },
  { iata: 'SVQ', city: 'Sevilla', lat: 37.42, lon: -5.9 },
  { iata: 'BIO', city: 'Bilbao', lat: 43.3, lon: -2.91 },
  { iata: 'SCQ', city: 'Santiago', lat: 42.9, lon: -8.42 },
  { iata: 'VGO', city: 'Vigo', lat: 42.23, lon: -8.63 },
  { iata: 'OVD', city: 'Asturias', lat: 43.56, lon: -6.03 },
  { iata: 'ZAZ', city: 'Zaragoza', lat: 41.67, lon: -1.04 },
  { iata: 'GRX', city: 'Granada', lat: 37.19, lon: -3.78 },
  { iata: 'IBZ', city: 'Ibiza', lat: 38.87, lon: 1.37 },
  { iata: 'LPA', city: 'Gran Canaria', lat: 27.93, lon: -15.39 },
  { iata: 'TFN', city: 'Tenerife Norte', lat: 28.48, lon: -16.34 },
  { iata: 'SDR', city: 'Santander', lat: 43.43, lon: -3.82 },
  { iata: 'VLL', city: 'Valladolid', lat: 41.71, lon: -4.85 },
]

export const DEFAULT_AIRPORT = 'MAD'

export const airportByIata = (iata: string) => AIRPORTS.find((a) => a.iata === iata) ?? AIRPORTS[0]
