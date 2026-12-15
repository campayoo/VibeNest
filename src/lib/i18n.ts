/** Textos de la interfaz (ES/EN) y hook de acceso. El proveedor vive en I18nProvider.tsx. */
import { createContext, useContext } from 'react'

export type Lang = 'es' | 'en'

export const dict = {
  es: {
    tagline: 'Tu campamento base para viajar en grupo',
    heroA: 'Diseña tu nido en 3D.',
    heroB: 'Planea el viaje desde dentro.',
    heroText:
      'Crea una sala con tus amigos, elige Low-Cost o High-Cost y usa cada objeto de la habitación para gestionar presupuesto, itinerario, maleta y camas.',
    f1t: 'Estudio 3D', f1d: 'Diseña tu habitación o alojamiento con muebles modulares.',
    f2t: 'Hucha del grupo', f2d: 'Presupuesto compartido y gasto por persona.',
    f3t: 'Pizarra de planes', f3d: 'Itinerario por días con votaciones.',
    f4t: 'Maleta común', f4d: 'Checklist para no repetir equipaje.',
    loading3d: 'Cargando escena 3D…',
    profileTitle: 'Tu perfil rápido',
    yourName: 'Tu nombre',
    namePh: 'Ej. Lucía',
    googleSoon: 'Entrar con Google (próximamente)',
    createTab: 'Crear sala',
    joinTab: 'Unirme',
    roomName: 'Nombre del viaje',
    roomNamePh: 'Ej. Lisboa en Semana Santa',
    tripMode: 'Modo de viaje',
    low: 'Low-Cost', mid: 'Equilibrado', high: 'High-Cost',
    create: 'Crear sala',
    code: 'Código de sala',
    codePh: 'Ej. NEST-7K2',
    join: 'Entrar',
    needName: 'Escribe tu nombre primero',
    badCode: 'El código debe tener el formato NEST-XXX',
    recent: 'Tus salas',
    back: 'Salir',
    copyLink: 'Copiar enlace',
    copied: '¡Copiado!',
    members: 'Miembros',
    lobbyTitle: 'Campamento base',
    lobbyNext: 'Arrastra para girar la vista y usa la rueda o pellizca para hacer zoom.',
    catalogTitle: 'Añadir muebles',
    items: 'objetos',
    it_bed: 'Cama', it_bunk: 'Litera', it_desk: 'Escritorio', it_chair: 'Silla', it_sofa: 'Sofá', it_plant: 'Planta',
    it_lamp: 'Lámpara', it_rug: 'Alfombra', it_suitcase: 'Maleta', it_whiteboard: 'Pizarra', it_piggy: 'Hucha',
    localNote: 'Las salas se guardan en este navegador. La sincronización en tiempo real llegará con Supabase.',
  },
  en: {
    tagline: 'Your base camp for group trips',
    heroA: 'Design your nest in 3D.',
    heroB: 'Plan the trip from inside.',
    heroText:
      'Create a room with your friends, pick Low-Cost or High-Cost and use every object in the room to manage budget, itinerary, packing and beds.',
    f1t: '3D Studio', f1d: 'Design your room or stay with modular furniture.',
    f2t: 'Group piggy bank', f2d: 'Shared budget and cost per person.',
    f3t: 'Plans board', f3d: 'Day-by-day itinerary with voting.',
    f4t: 'Shared suitcase', f4d: 'Checklist so nobody packs the same thing.',
    loading3d: 'Loading 3D scene…',
    profileTitle: 'Quick profile',
    yourName: 'Your name',
    namePh: 'e.g. Lucy',
    googleSoon: 'Sign in with Google (coming soon)',
    createTab: 'Create room',
    joinTab: 'Join',
    roomName: 'Trip name',
    roomNamePh: 'e.g. Lisbon spring break',
    tripMode: 'Trip mode',
    low: 'Low-Cost', mid: 'Balanced', high: 'High-Cost',
    create: 'Create room',
    code: 'Room code',
    codePh: 'e.g. NEST-7K2',
    join: 'Join',
    needName: 'Enter your name first',
    badCode: 'Code must look like NEST-XXX',
    recent: 'Your rooms',
    back: 'Leave',
    copyLink: 'Copy link',
    copied: 'Copied!',
    members: 'Members',
    lobbyTitle: 'Base camp',
    lobbyNext: 'Drag to orbit the view and scroll or pinch to zoom.',
    catalogTitle: 'Add furniture',
    items: 'items',
    it_bed: 'Bed', it_bunk: 'Bunk bed', it_desk: 'Desk', it_chair: 'Chair', it_sofa: 'Sofa', it_plant: 'Plant',
    it_lamp: 'Lamp', it_rug: 'Rug', it_suitcase: 'Suitcase', it_whiteboard: 'Whiteboard', it_piggy: 'Piggy bank',
    localNote: 'Rooms are saved in this browser. Real-time sync will arrive with Supabase.',
  },
} as const

export type TKey = keyof (typeof dict)['es']

export interface I18nCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: TKey) => string
}

export const I18nContext = createContext<I18nCtx | null>(null)

export function initialLang(): Lang {
  const saved = localStorage.getItem('vn.lang')
  if (saved === 'es' || saved === 'en') return saved
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function useI18n() {
  const c = useContext(I18nContext)
  if (!c) throw new Error('useI18n outside provider')
  return c
}
