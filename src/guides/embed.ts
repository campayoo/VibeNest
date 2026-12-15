/**
 * Script de las guías estáticas: monta la casa 3D del destino cuando su hueco se acerca a la
 * pantalla. Este archivo es diminuto; React, three y la habitación se descargan solo entonces,
 * así la guía sigue cargando al instante y Google lee el mismo HTML.
 */
const slot = document.querySelector<HTMLElement>('[data-room]')

if (slot) {
  // Si no se puede descargar (sin red), el hueco se queda con su texto estático: la guía sigue completa.
  const start = () => void import('./embedRoom').then((m) => m.mountRoom(slot)).catch(() => {})
  if (!('IntersectionObserver' in window)) start()
  else {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      start()
    }, { rootMargin: '300px' })
    io.observe(slot)
  }
}
