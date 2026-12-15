/** Textos de la interfaz (ES/EN) y hook de acceso. El proveedor vive en I18nProvider.tsx. */
import { createContext, useContext } from 'react'

export type Lang = 'es' | 'en'

export const dict = {
  es: {
    tagline: 'Tu agencia de viajes con IA para ir en grupo',
    heroA: 'Diseñad el viaje juntos.',
    heroB: 'La IA pone las ideas.',
    heroText:
      'Contad de dónde salís, cuándo, cuántos sois y qué os apetece: VibeNest os propone países y ciudades, calcula el presupuesto Low-Cost o High-Cost y monta vuestro campamento base en 3D.',
    f1t: 'Ideas con IA', f1d: 'Destinos y planes según vuestros gustos, fechas y bolsillo.',
    f2t: 'Hucha del grupo', f2d: 'Presupuesto por categorías y gasto por persona.',
    f3t: 'Pizarra de planes', f3d: 'Itinerario por días con votaciones.',
    f4t: 'Campamento base 3D', f4d: 'La habitación refleja vuestro viaje.',
    loading3d: 'Cargando escena 3D…',
    flightFrom: 'Vuelo i/v ≈',
    profileTitle: 'Empieza tu viaje',
    yourName: 'Tu nombre',
    namePh: 'Ej. Lucía',
    googleSoon: 'Entrar con Google (próximamente)',
    createTab: 'Crear viaje',
    joinTab: 'Unirme',
    roomName: 'Nombre del viaje',
    roomNamePh: 'Ej. Escapada de Semana Santa',
    tripMode: 'Estilo de viaje',
    low: 'Low-Cost', mid: 'Equilibrado', high: 'High-Cost',
    create: 'Crear viaje',
    code: 'Código del viaje',
    codePh: 'Ej. NEST-7K2',
    join: 'Entrar',
    needName: 'Escribe tu nombre primero',
    badCode: 'El código debe tener el formato NEST-XXX',
    recent: 'Tus viajes',
    back: 'Salir',
    copyLink: 'Invitar',
    copied: '¡Enlace copiado!',
    members: 'Grupo',
    notFound: 'No existe ningún viaje con ese código',
    loadingTrip: 'Abriendo el viaje…',
    syncLive: 'Sincronizado con el grupo', syncOffline: 'Sin conexión: los cambios se enviarán solos',
    goHome: 'Volver al inicio',
    airport: 'Aeropuerto de salida',
    stepBasics: 'Datos', stepDestination: 'Destino', stepStay: 'Alojamiento',
    prev: 'Atrás', next: 'Siguiente', finish: 'Listo',
    destList: 'Lista', destAi: 'Ideas IA',
    searchPh: 'Busca ciudad o país…',
    r_all: 'Todos', r_spain: 'España', r_europe: 'Europa', r_world: 'Mundo',
    otherDest: 'Usar otro destino:',
    recommended: 'Recomendado', perNight: 'por persona/noche', nights: 'noches',
    stayNote: 'Precios orientativos. Pulsa un buscador para ver ofertas reales con vuestras fechas y personas.',
    editBasics: 'Editar datos', changeDest: 'Cambiar destino', changeStay: 'Cambiar alojamiento',
    stayLabel: 'Alojamiento',
    tabSummary: 'Resumen', tabRoom: 'Campamento',
    noDestination: 'Sin destino aún',
    start: 'Ida', end: 'Vuelta', travelers: 'Viajeros', budget: 'Máx. por persona (€)',
    budgetPh: 'Opcional',
    interests: '¿Qué os apetece?',
    i_beach: 'Playa', i_culture: 'Cultura', i_party: 'Fiesta', i_nature: 'Naturaleza', i_food: 'Gastronomía',
    i_adventure: 'Aventura', i_snow: 'Nieve', i_city: 'Ciudad',
    wish: 'Cuéntaselo a la IA',
    wishPh: 'Ej. algo con playa y buen ambiente, nada de frío, que no sea muy caro',
    generate: 'Darme ideas', generating: 'Pensando ideas…',
    byAi: 'Ideas de la IA', byLocal: 'Ideas del motor local',
    perPerson: 'por persona', choose: 'Elegir destino', chosen: 'Destino elegido',
    ideasEmpty: 'Rellenad los datos del viaje y pulsad «Darme ideas».',
    days: 'días', people: 'personas', total: 'Total grupo',
    c_travel: 'Transporte', c_lodging: 'Alojamiento', c_food: 'Comida', c_local: 'Transporte local', c_leisure: 'Ocio',
    pickFirst: 'Elegid un destino para ver el presupuesto.',
    estimateNote: 'Estimación orientativa desde vuestro aeropuerto. Cambia el estilo o el alojamiento para comparar.',
    roomNote: 'La habitación se genera sola: una cama por cada dos viajeros, una maleta por persona y decoración según el estilo.',
  },
  en: {
    tagline: 'Your AI travel agency for group trips',
    heroA: 'Design the trip together.',
    heroB: 'AI brings the ideas.',
    heroText:
      'Tell us where you leave from, when, how many you are and what you feel like: VibeNest suggests countries and cities, works out a Low-Cost or High-Cost budget and builds your 3D base camp.',
    f1t: 'AI ideas', f1d: 'Destinations and plans for your tastes, dates and wallet.',
    f2t: 'Group piggy bank', f2d: 'Budget by category and cost per person.',
    f3t: 'Plans board', f3d: 'Day-by-day itinerary with voting.',
    f4t: '3D base camp', f4d: 'The room mirrors your trip.',
    loading3d: 'Loading 3D scene…',
    flightFrom: 'Return flight ≈',
    profileTitle: 'Start your trip',
    yourName: 'Your name',
    namePh: 'e.g. Lucy',
    googleSoon: 'Sign in with Google (coming soon)',
    createTab: 'Create trip',
    joinTab: 'Join',
    roomName: 'Trip name',
    roomNamePh: 'e.g. Spring break getaway',
    tripMode: 'Travel style',
    low: 'Low-Cost', mid: 'Balanced', high: 'High-Cost',
    create: 'Create trip',
    code: 'Trip code',
    codePh: 'e.g. NEST-7K2',
    join: 'Join',
    needName: 'Enter your name first',
    badCode: 'Code must look like NEST-XXX',
    recent: 'Your trips',
    back: 'Leave',
    copyLink: 'Invite',
    copied: 'Link copied!',
    members: 'Group',
    notFound: 'There is no trip with that code',
    loadingTrip: 'Opening the trip…',
    syncLive: 'Synced with the group', syncOffline: 'Offline: changes will be sent automatically',
    goHome: 'Back to home',
    airport: 'Departure airport',
    stepBasics: 'Details', stepDestination: 'Destination', stepStay: 'Stay',
    prev: 'Back', next: 'Next', finish: 'Done',
    destList: 'List', destAi: 'AI ideas',
    searchPh: 'Search city or country…',
    r_all: 'All', r_spain: 'Spain', r_europe: 'Europe', r_world: 'World',
    otherDest: 'Use another destination:',
    recommended: 'Recommended', perNight: 'per person/night', nights: 'nights',
    stayNote: 'Rough prices. Tap a search site to see real deals for your dates and group.',
    editBasics: 'Edit details', changeDest: 'Change destination', changeStay: 'Change stay',
    stayLabel: 'Stay',
    tabSummary: 'Overview', tabRoom: 'Base camp',
    noDestination: 'No destination yet',
    start: 'Depart', end: 'Return', travelers: 'Travellers', budget: 'Max per person (€)',
    budgetPh: 'Optional',
    interests: 'What are you into?',
    i_beach: 'Beach', i_culture: 'Culture', i_party: 'Nightlife', i_nature: 'Nature', i_food: 'Food',
    i_adventure: 'Adventure', i_snow: 'Snow', i_city: 'City',
    wish: 'Tell the AI',
    wishPh: 'e.g. somewhere with beaches and a good vibe, nothing cold, not too pricey',
    generate: 'Give me ideas', generating: 'Thinking of ideas…',
    byAi: 'AI ideas', byLocal: 'Local engine ideas',
    perPerson: 'per person', choose: 'Choose destination', chosen: 'Chosen destination',
    ideasEmpty: 'Fill in the trip details and press “Give me ideas”.',
    days: 'days', people: 'people', total: 'Group total',
    c_travel: 'Transport', c_lodging: 'Lodging', c_food: 'Food', c_local: 'Local transport', c_leisure: 'Leisure',
    pickFirst: 'Choose a destination to see the budget.',
    estimateNote: 'Rough estimate from your airport. Change style or stay to compare.',
    roomNote: 'The room builds itself: one bed per two travellers, one suitcase each and decor that matches the style.',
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
