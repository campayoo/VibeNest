/**
 * Tipos de alojamiento con precio orientativo derivado del coste de vida del destino
 * y enlaces a buscadores reales ya filtrados por ciudad, fechas y personas.
 */
import type { CustomStay } from '../lib/rooms'
import type { L10n } from './destinations'

export type StayType = 'hostel' | 'apartment' | 'hotel' | 'boutique'
export const STAY_TYPES: StayType[] = ['hostel', 'apartment', 'hotel', 'boutique']
/** Elección del grupo: un tipo orientativo o su propio alojamiento. */
export type StayChoice = StayType | 'custom'

export interface StayInfo {
  /** Precio por persona y noche = gasto diario del destino × factor. */
  factor: number
  icon: 'bunk' | 'home' | 'building' | 'gem'
  title: L10n
  blurb: L10n
  /** Buscadores recomendados para este tipo. */
  providers: Provider[]
}

export type Provider = 'booking' | 'hostelworld' | 'airbnb'

export const STAYS: Record<StayType, StayInfo> = {
  hostel: {
    factor: 0.4, icon: 'bunk', providers: ['hostelworld', 'booking'],
    title: { es: 'Hostal / albergue', en: 'Hostel' },
    blurb: { es: 'Habitación compartida o privada, ambiente social. Lo más barato.', en: 'Shared or private room, social vibe. Cheapest option.' },
  },
  apartment: {
    factor: 0.55, icon: 'home', providers: ['airbnb', 'booking'],
    title: { es: 'Apartamento entero', en: 'Whole apartment' },
    blurb: { es: 'Cocina y salón para el grupo. Ideal a partir de 4 personas.', en: 'Kitchen and living room for the group. Great for 4+ people.' },
  },
  hotel: {
    factor: 0.8, icon: 'building', providers: ['booking'],
    title: { es: 'Hotel 3★', en: '3★ hotel' },
    blurb: { es: 'Habitaciones dobles, recepción 24 h y limpieza diaria.', en: 'Double rooms, 24h reception and daily cleaning.' },
  },
  boutique: {
    factor: 1.8, icon: 'gem', providers: ['booking', 'airbnb'],
    title: { es: 'Boutique / 4-5★', en: 'Boutique / 4-5★' },
    blurb: { es: 'Diseño, ubicación top y extras. Para darse un capricho.', en: 'Design, top location and perks. Treat yourselves.' },
  },
}

/** Alojamiento recomendado por defecto según el estilo de viaje. */
export const STAY_FOR_MODE = { low: 'hostel', mid: 'apartment', high: 'boutique' } as const satisfies Record<string, StayType>

export const stayNightly = (daily: number, type: StayType) => Math.max(8, Math.round(daily * STAYS[type].factor))

/** Enlace al buscador con ciudad, fechas y número de personas. */
export function providerUrl(p: Provider, city: string, start: string, end: string, people: number): string {
  const q = encodeURIComponent(city)
  switch (p) {
    case 'booking':
      return `https://www.booking.com/searchresults.html?ss=${q}&checkin=${start}&checkout=${end}&group_adults=${people}&no_rooms=${Math.ceil(people / 2)}`
    case 'hostelworld':
      return `https://www.hostelworld.com/search?search_keywords=${q}&date_from=${start}&date_to=${end}&number_of_guests=${people}`
    case 'airbnb':
      return `https://www.airbnb.com/s/${q}/homes?checkin=${start}&checkout=${end}&adults=${people}`
  }
}

/** Nombre que se muestra del alojamiento elegido. */
export function stayTitle(choice: StayChoice, custom: CustomStay | undefined, lang: keyof L10n): string {
  return choice === 'custom' ? custom?.name ?? '' : STAYS[choice].title[lang]
}
