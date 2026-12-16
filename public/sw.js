/**
 * Service worker de VibeNest: permite instalar la app y abrirla sin conexión.
 * - Páginas (la app y cada guía): primero red (siempre lo último) y, sin conexión, la copia guardada de esa
 *   misma página (o la de la app si no hay copia).
 * - /assets/ (con hash en el nombre, nunca cambian): primero caché.
 * - Resto del mismo origen: caché al momento y se actualiza por detrás.
 * Las peticiones a otros dominios (Supabase, fotos, tiempo…) no se tocan.
 */
const CACHE = 'vibenest-v4' // subir al cambiar iconos o archivos sin hash

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  const put = (res) => {
    if (res.ok) {
      const copy = res.clone()
      caches.open(CACHE).then((c) => c.put(req, copy))
    }
    return res
  }

  if (req.mode === 'navigate') {
    // no-cache: siempre pregunta al servidor (GitHub Pages deja el HTML 10 min en caché y se verían versiones viejas).
    event.respondWith(fetch(new Request(req, { cache: 'no-cache' })).then(put).catch(async () => (await caches.match(req)) || caches.match(self.registration.scope)))
  } else if (url.pathname.includes('/assets/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put)))
  } else {
    event.respondWith(caches.match(req).then((hit) => {
      const fresh = fetch(req).then(put).catch(() => hit)
      return hit || fresh
    }))
  }
})
