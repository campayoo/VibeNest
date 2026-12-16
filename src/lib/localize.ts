/**
 * Un viaje lo crea una persona en su idioma, pero cada miembro lo ve en el suyo: los destinos de la
 * lista (nombre, país e ideas) se enseñan en el idioma de quien mira (los planes, con localizeActivity).
 * Lo que el grupo escribió a mano no se toca.
 */
import type { Suggestion } from '../ai/types'
import { DESTINATIONS, cityName } from '../data/destinations'
import type { Lang } from './i18n'
import type { Trip } from './rooms'

const BY_ID = new Map(DESTINATIONS.map((d) => [d.id, d]))

/** Destino guardado en el idioma `lang`, si es uno de la lista y el grupo no le cambió el nombre. */
export function localizePlace(s: Suggestion, lang: Lang): Suggestion {
  const d = BY_ID.get(s.id)
  if (!d || (s.city !== d.city && s.city !== d.cityEn) || s.city === cityName(d, lang)) return s
  return { ...s, city: cityName(d, lang), country: d.country[lang], ideas: d.ideas.map((i) => i[lang]) }
}

export function localizeTrip(t: Trip, lang: Lang): Trip {
  return {
    ...t,
    destination: t.destination && localizePlace(t.destination, lang),
    candidates: t.candidates?.map((c) => localizePlace(c, lang)),
    stops: t.stops?.map((s) => ({ ...s, dest: localizePlace(s.dest, lang) })),
  }
}
