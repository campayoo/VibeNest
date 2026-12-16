/**
 * Tipo de casa según el viaje: la forma del edificio y lo que la rodea (casa de playa sobre pilotes,
 * cabaña de troncos en la nieve, ático en una azotea, casa rural de piedra o el piso de siempre).
 * Se combina con el estilo del país (roomStyle.ts), que pone colores, suelo y detalles: una cabaña
 * en Japón y otra en Noruega tienen la misma forma pero no se parecen por dentro.
 * Sin dependencias de three: lo usan también las guías estáticas.
 */
import type { Interest } from '../data/destinations'
import type { TripKind } from './rooms'

export type HouseFormId = 'flat' | 'beach' | 'cabin' | 'city' | 'country'
export const HOUSE_FORMS: HouseFormId[] = ['flat', 'beach', 'cabin', 'city', 'country']

/** Emoji que resume cada tipo en la interfaz. */
export const FORM_ICON: Record<HouseFormId, string> = { flat: '🏢', beach: '🏖️', cabin: '🏔️', city: '🌆', country: '🌳' }

/** Qué casa pide cada interés. La comida no decide: manda el siguiente interés del destino. */
const BY_TAG: Partial<Record<Interest, HouseFormId>> = {
  beach: 'beach', city: 'city', culture: 'city', party: 'city', nature: 'country', adventure: 'country',
}

/**
 * Casa que corresponde a un viaje. La nieve manda siempre (cabaña); si no, el interés principal del
 * destino (sus etiquetas van de más a menos importante) o, sin destino, lo que le gusta al grupo.
 * Una estancia larga (Erasmus) es un piso.
 */
export function formFor(dest?: { tags?: Interest[] }, kind?: TripKind, interests?: Interest[]): HouseFormId {
  if (kind === 'stay') return 'flat'
  const tags = dest?.tags?.length ? dest.tags : interests ?? []
  if (tags.includes('snow')) return 'cabin'
  for (const tag of tags) {
    const form = BY_TAG[tag]
    if (form) return form
  }
  return 'flat'
}
