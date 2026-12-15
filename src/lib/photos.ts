/**
 * Fotos reales de los destinos desde Wikipedia (imágenes libres de Wikimedia Commons).
 * Se pide el resumen del artículo de la ciudad y se usa su imagen principal; el resultado
 * (también «sin foto») se guarda en localStorage para no repetir peticiones.
 */
import { useEffect, useState } from 'react'
import { DEST_PHOTOS } from '../data/photos'

const KEY = 'vn.photo.'
const pending = new Map<string, Promise<string | null>>()

/** «Nápoles y Amalfi» → «Nápoles», «Sicilia (Palermo)» → «Sicilia», «Andorra / Pirineos» → «Andorra». */
export const photoTitle = (city: string) => city.split(/ y | e | and |\(|\/|,/)[0].trim()

/** Wikipedia limita las ráfagas: como mucho 2 peticiones a la vez. */
let active = 0
const queue: Array<() => void> = []
async function limited<T>(job: () => Promise<T>): Promise<T> {
  if (active >= 2) await new Promise<void>((r) => queue.push(r))
  active++
  try {
    return await job()
  } finally {
    active--
    queue.shift()?.()
  }
}

/** Error temporal (p. ej. 429): no se guarda en caché para reintentar más tarde. */
class Transient extends Error {}

async function lookup(lang: 'es' | 'en', title: string): Promise<string | null> {
  // API «action» con pageimages: admite CORS anónimo (origin=*) y sigue redirecciones.
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&pithumbsize=1280&titles=${encodeURIComponent(title)}`
  const res = await limited(() => fetch(url))
  if (!res.ok) throw new Transient()
  const data = (await res.json()) as { query?: { pages?: Record<string, { thumbnail?: { source: string } }> } }
  const page = Object.values(data.query?.pages ?? {})[0]
  const src = page?.thumbnail?.source
  // Banderas, mapas y escudos no sirven como foto.
  return src && !/flag_of|location_map|_map|locator|coat_of_arms|escudo|\.svg/i.test(src) ? src : null
}

/** URL de la foto de un lugar (o null si no hay), con caché local y peticiones deduplicadas. */
export function placePhoto(city: string): Promise<string | null> {
  const title = photoTitle(city)
  const cached = localStorage.getItem(KEY + title)
  if (cached !== null) return Promise.resolve(cached || null)
  let p = pending.get(title)
  if (!p) {
    p = lookup('es', title)
      .then((url) => url ?? lookup('en', title))
      .then((url) => {
        localStorage.setItem(KEY + title, url ?? '')
        return url
      })
      .catch(() => {
        pending.delete(title) // fallo temporal o sin red: se reintentará en otra visita
        return null
      })
    pending.set(title, p)
  }
  return p
}

/**
 * Hook: portada elegida por el grupo, si no la foto ya incluida del destino curado (por id),
 * si no la que se busque en Wikipedia por nombre.
 */
export function usePlacePhoto(city: string | undefined, override?: string, id?: string): string | null {
  const bundled = id ? DEST_PHOTOS[id] : undefined
  const [found, setFound] = useState<{ city: string; url: string | null } | null>(null)
  useEffect(() => {
    if (!city || override || bundled) return
    let alive = true
    void placePhoto(city).then((url) => alive && setFound({ city, url }))
    return () => { alive = false }
  }, [city, override, bundled])
  if (override) return override
  if (bundled) return bundled
  return found && found.city === city ? found.url : null
}
