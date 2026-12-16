/**
 * El pájaro de papel del logo cruza la pantalla en los momentos que importan: al mandar la invitación al grupo
 * y al terminar de crear el viaje. Es un vuelo corto (menos de un segundo) que sale desde donde has tocado,
 * hecho con Web Animations (va por el compositor, no bloquea nada) y que no aparece si el sistema pide menos movimiento.
 * Mismo dibujo que la pantalla de carga de index.html.
 */
const BIRD = '<svg viewBox="0 0 100 100" width="56" height="56" aria-hidden="true"><path d="M18 56 82 30 58 74 50 60z" fill="#faf6f0" stroke="#1f1a17" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 60 82 30 44 66z" fill="#ffd2c2" stroke="#1f1a17" stroke-width="2.5" stroke-linejoin="round"/><circle cx="70" cy="38" r="2.6" fill="#1f1a17"/><path d="M81 31h8l-6 5z" fill="#f5a524"/></svg>'

/** Hace volar el pájaro desde `from` (un elemento o un punto) hacia arriba a la derecha, fuera de la pantalla. */
export function flyBird(from?: Element | { x: number; y: number } | null) {
  if (typeof document === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = from instanceof Element ? from.getBoundingClientRect() : null
  const x = r ? r.left + r.width / 2 : from && 'x' in from ? from.x : innerWidth / 2
  const y = r ? r.top + r.height / 2 : from && 'y' in from ? from.y : innerHeight * 0.7
  const el = document.createElement('div')
  el.innerHTML = BIRD
  Object.assign(el.style, { position: 'fixed', left: '0', top: '0', zIndex: '90', pointerEvents: 'none', willChange: 'transform' })
  document.body.append(el)
  const dx = innerWidth - x + 80
  const at = (k: number, s: number, rot: number, flap = 1) =>
    `translate(${x - 28 + dx * k * k}px, ${y - 28 - (y + 80) * k}px) rotate(${rot}deg) scale(${s}, ${s * flap})`
  el.animate([
    { transform: at(0, 0.4, -10), opacity: 0 },
    { transform: at(0.12, 1, -18, 0.8), opacity: 1, offset: 0.15 },
    { transform: at(0.35, 1, -24), offset: 0.4 },
    { transform: at(0.6, 0.95, -28, 0.8), offset: 0.65 },
    { transform: at(1, 0.8, -32), opacity: 0.9 },
  ], { duration: 950, easing: 'cubic-bezier(.4,0,.6,1)' }).finished.finally(() => el.remove())
}
