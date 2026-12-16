/**
 * Estadísticas anónimas, sin cookies: cuántas visitas hay y cuántas acaban en un viaje con amigos.
 * No se guarda nada en el navegador ni se manda ningún identificador (ni tuyo, ni del viaje, ni la IP):
 * solo el nombre del suceso, la pantalla sin códigos, la web de la que vienes, móvil/ordenador e idioma.
 * Se apunta con la función `track` de Supabase (ver la migración «anonymous_events»); si falla, no pasa nada.
 * Las guías estáticas usan la misma llamada (TRACK_JS en guides/render.ts).
 */
export type TrackEvent = 'view' | 'trip_create' | 'invite_share' | 'join' | 'guide_cta' | 'story_share'

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/** Ruta sin códigos de viaje (#/sala/NEST-AB12CD → #/sala), para no guardar nada que identifique un viaje. */
const cleanPath = (hash: string) => (hash || '#/').replace(/\/(sala|join)\/[^/?#]+/i, '/$1').slice(0, 120)

/** Web de origen solo si es otra (google.com, wa.me…); la propia no aporta nada. */
const referrer = () => {
  try {
    const host = document.referrer ? new URL(document.referrer).host : ''
    return host && host !== location.host ? host : null
  } catch {
    return null
  }
}

export function track(name: TrackEvent) {
  if (!URL_ || !KEY || navigator.webdriver) return
  const body = JSON.stringify({
    p_name: name,
    p_path: cleanPath(location.hash),
    p_ref: name === 'view' ? referrer() : null,
    p_device: matchMedia('(max-width: 768px)').matches ? 'm' : 'd',
    p_lang: document.documentElement.lang === 'en' ? 'en' : 'es',
  })
  fetch(`${URL_}/rest/v1/rpc/track`, {
    method: 'POST', keepalive: true, body,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
  }).catch(() => {})
}
