/** Dirección de la guía de cada destino («Nueva York» → «guias/nueva-york/»), compartida por las guías estáticas y la app. */
import { DESTINATIONS, type Destination } from '../data/destinations'

const slugs = new Map<string, string>()
for (const d of DESTINATIONS) {
  let s = d.city.split(/[(/]/)[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if ([...slugs.values()].includes(s)) s = `${s}-${d.id}`
  slugs.set(d.id, s)
}

export const guidePath = (d: Pick<Destination, 'id'>) => `guias/${slugs.get(d.id)}/`
