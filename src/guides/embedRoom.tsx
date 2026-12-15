/**
 * Casa 3D del destino dentro de una guía estática: la misma habitación que genera la app
 * (estilo del país, póster con la ciudad, banderines con su bandera), girando sola.
 * Al tocar un objeto se explica qué parte del viaje abre en la app.
 */
import { createRoot } from 'react-dom/client'
import ErrorBoundary from '../components/ErrorBoundary'
import RoomPreview from '../components/RoomPreview'
import type { Interest } from '../data/destinations'
import { dict, I18nContext, type I18nCtx } from '../lib/i18n'
import type { RoomAction } from '../three/furniture/specs'

/** Qué hace cada objeto en la app, contado para quien aún no la conoce. */
const ACTION_TEXT: Record<RoomAction, string> = {
  pack: '🧳 La maleta: la lista de equipaje de cada uno, hecha sola',
  money: '🐷 La hucha: presupuesto, gastos y quién debe a quién',
  plan: '📋 La pizarra: los planes que vota el grupo',
  route: '🗺️ El mapa: la ruta en el globo',
  sleep: '🛏️ Las camas: quién duerme dónde',
}

/** Las guías están en español: el contexto de idioma es fijo y no toca <html lang>. */
const ES: I18nCtx = { lang: 'es', setLang: () => {}, t: (k) => dict.es[k] }

/** Sustituye el contenido del hueco (foto y bandera de reserva) por la habitación. */
export function mountRoom(slot: HTMLElement) {
  const { city = '', flag = '', tags = '', people = '4' } = slot.dataset
  const place = { city, flag, tags: tags.split(',').filter(Boolean) as Interest[] }
  const caption = slot.parentElement?.querySelector<HTMLElement>('[data-room-caption]')
  const show = (a: RoomAction | null) => {
    if (caption && a) caption.textContent = ACTION_TEXT[a]
  }
  slot.classList.add('live')
  createRoot(slot).render(
    <I18nContext.Provider value={ES}>
      {/* Sin WebGL: la bandera grande en lugar de la casa, sin errores a la vista. */}
      <ErrorBoundary fallback={() => <div className="wait"><b>{flag}</b>{ES.t('no3d')}</div>}>
        <RoomPreview place={place} travelers={Number(people)} onAction={show} hint={false} />
      </ErrorBoundary>
    </I18nContext.Provider>,
  )
}
