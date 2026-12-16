/**
 * Casa 3D del destino dentro de una guía estática: la misma habitación que genera la app
 * (estilo del país, póster con la ciudad, banderines con su bandera), girando sola.
 * Al tocar un objeto se explica qué parte del viaje abre en la app.
 */
import { createRoot } from 'react-dom/client'
import ErrorBoundary from '../components/ErrorBoundary'
import RoomPreview from '../components/RoomPreview'
import type { Interest } from '../data/destinations'
import { dict, I18nContext, type I18nCtx, type Lang } from '../lib/i18n'
import type { RoomAction } from '../three/furniture/specs'

/** Qué hace cada objeto en la app, contado para quien aún no la conoce. */
const ACTION_TEXT: Record<Lang, Record<RoomAction, string>> = {
  es: {
    pack: '🧳 La maleta: la lista de equipaje de cada uno, hecha sola',
    money: '🐷 La hucha: presupuesto, gastos y quién debe a quién',
    plan: '📋 La pizarra: los planes que vota el grupo',
    route: '🗺️ El mapa: la ruta en el globo',
    sleep: '🛏️ Las camas: quién duerme dónde',
  },
  en: {
    pack: '🧳 The suitcase: everyone’s packing list, made for you',
    money: '🐷 The piggy bank: budget, expenses and who owes whom',
    plan: '📋 The whiteboard: the plans the group votes on',
    route: '🗺️ The map: your route on the globe',
    sleep: '🛏️ The beds: who sleeps where',
  },
}

/** Cada guía está en un idioma (<html lang>): la casa habla el mismo y no lo cambia. */
const LANG: Lang = document.documentElement.lang === 'en' ? 'en' : 'es'
const CTX: I18nCtx = { lang: LANG, setLang: () => {}, t: (k) => dict[LANG][k] }

/** Sustituye el contenido del hueco (foto y bandera de reserva) por la habitación. */
export function mountRoom(slot: HTMLElement) {
  const { city = '', flag = '', tags = '', people = '4' } = slot.dataset
  const place = { city, flag, tags: tags.split(',').filter(Boolean) as Interest[] }
  const caption = slot.parentElement?.querySelector<HTMLElement>('[data-room-caption]')
  const show = (a: RoomAction | null) => {
    if (caption && a) caption.textContent = ACTION_TEXT[LANG][a]
  }
  slot.classList.add('live')
  createRoot(slot).render(
    <I18nContext.Provider value={CTX}>
      {/* Sin WebGL: la bandera grande en lugar de la casa, sin errores a la vista. */}
      <ErrorBoundary fallback={() => <div className="wait"><b>{flag}</b>{CTX.t('no3d')}</div>}>
        <RoomPreview place={place} travelers={Number(people)} onAction={show} hint={false} />
      </ErrorBoundary>
    </I18nContext.Provider>,
  )
}
