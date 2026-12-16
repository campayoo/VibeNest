/**
 * Tipo de casa según el viaje: la forma del edificio y lo que la rodea (casa de playa sobre pilotes,
 * cabaña de troncos en la nieve, ático en una azotea, casa rural de piedra o el piso de siempre).
 * Se combina con el estilo del país (roomStyle.ts), que pone colores, suelo y detalles: una cabaña
 * en Japón y otra en Noruega tienen la misma forma pero no se parecen por dentro.
 * Sin dependencias de three: lo usan también las guías estáticas.
 */
import type { Interest } from '../data/destinations'
import type { RoomStyleId } from './roomStyle'
import type { TripKind } from './rooms'

export type HouseFormId = 'flat' | 'beach' | 'cabin' | 'city' | 'country' | 'riad' | 'jungle'
export const HOUSE_FORMS: HouseFormId[] = ['flat', 'beach', 'cabin', 'city', 'country', 'riad', 'jungle']

/** Emoji que resume cada tipo en la interfaz. */
export const FORM_ICON: Record<HouseFormId, string> = { flat: '🏢', beach: '🏖️', cabin: '🏔️', city: '🌆', country: '🌳', riad: '🕌', jungle: '🦜' }

/** Qué casa pide cada interés. La comida no decide: manda el siguiente interés del destino. */
const BY_TAG: Partial<Record<Interest, HouseFormId>> = {
  beach: 'beach', city: 'city', culture: 'city', party: 'city', nature: 'country', adventure: 'country',
}

/**
 * Casa que corresponde a un viaje. La nieve manda siempre (cabaña); si no, el interés principal del
 * destino (sus etiquetas van de más a menos importante) o, sin destino, lo que le gusta al grupo.
 * Una estancia larga (Erasmus) es un piso. El estilo del país afina: en Marruecos y Oriente Medio la
 * casa de ciudad o de campo es un riad; en el trópico, la de naturaleza es un bungaló en la selva.
 */
export function formFor(dest?: { tags?: Interest[] }, kind?: TripKind, interests?: Interest[], style?: RoomStyleId): HouseFormId {
  if (kind === 'stay') return 'flat'
  const form = byTags(dest?.tags?.length ? dest.tags : interests ?? [])
  if (style === 'moroccan' && form !== 'beach' && form !== 'cabin') return 'riad'
  if (style === 'tropical' && form === 'country') return 'jungle'
  return form
}

/** Casa según las etiquetas, de la más importante a la menos. */
function byTags(tags: Interest[]): HouseFormId {
  if (tags.includes('snow')) return 'cabin'
  for (const tag of tags) {
    const form = BY_TAG[tag]
    if (form) return form
  }
  return 'flat'
}
