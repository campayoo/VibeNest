/**
 * Dirección de la guía de cada destino, en cada idioma («Nueva York» → «guias/nueva-york/»,
 * «New York» → «en/guides/new-york/»). La comparten las guías estáticas y la app.
 */
import { DESTINATIONS, type Destination } from '../data/destinations'
import type { Lang } from '../lib/i18n'
import { STATIC_PATHS } from '../lib/sitePaths'

const slugify = (s: string) => s.split(/[(/]/)[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Slug único por idioma: si dos ciudades coinciden, la segunda lleva su id. */
function slugMap(name: (d: Destination) => string): Map<string, string> {
  const out = new Map<string, string>()
  const used = new Set<string>()
  for (const d of DESTINATIONS) {
    let s = slugify(name(d))
    if (used.has(s)) s = `${s}-${d.id}`
    used.add(s)
    out.set(d.id, s)
  }
  return out
}

const SLUGS: Record<Lang, Map<string, string>> = { es: slugMap((d) => d.city), en: slugMap((d) => d.cityEn) }

export const guidePath = (d: Pick<Destination, 'id'>, lang: Lang = 'es') => `${STATIC_PATHS[lang].guides}${SLUGS[lang].get(d.id)}/`

/**
 * Página de invitación de cada destino («i/lisboa/», «en/i/lisbon/»). El código del viaje va detrás de la almohadilla
 * («…/i/lisboa/#NEST-AB12CD»): no llega al servidor, así que una sola página estática por destino sirve para todos
 * los viajes, y WhatsApp enseña su vista previa (ciudad y foto) en vez de la genérica.
 * Devuelve `undefined` si el destino no es de la lista (destinos propios).
 */
export function invitePath(d: Pick<Destination, 'id'>, lang: Lang = 'es'): string | undefined {
  const slug = SLUGS[lang].get(d.id)
  return slug && `${lang === 'en' ? 'en/' : ''}i/${slug}/`
}
