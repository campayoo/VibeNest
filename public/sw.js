/**
 * Service worker de VibeNest: permite instalar la app y abrirla sin conexión.
 * - Páginas: primero red (siempre lo último) y, sin conexión, la copia guardada.
 * - /assets/ (con hash en el nombre, nunca cambian): primero caché.
 * - Resto del mismo origen: caché al momento y se actualiza por detrás.
 * Las peticiones a otros dominios (Supabase, fotos, tiempo…) no se tocan.
 */
const CACHE = 'vibenest-v2' // subir al cambiar iconos o archivos sin hash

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
      caches.open(CACHE).then((c) => c.put(req.mode === 'navigate' ? self.registration.scope : req, copy))
    }
    return res
  }

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(put).catch(() => caches.match(self.registration.scope)))
  } else if (url.pathname.includes('/assets/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put)))
  } else {
    event.respondWith(caches.match(req).then((hit) => {
      const fresh = fetch(req).then(put).catch(() => hit)
      return hit || fresh
    }))
  }
})
