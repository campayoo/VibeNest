/**
 * Guías públicas de VibeNest, en español e inglés: una página HTML estática por destino y listas
 * temáticas («escapadas en enero», «destinos de playa», «escapadas baratas»…), privacidad y el sitemap.
 *
 * Se generan en el build (vite build --ssr + scripts/build-guides.mjs) a partir de los mismos datos
 * y cálculos que la app, para que Google pueda leerlas: la app usa rutas con # que no se indexan.
 * Son HTML plano con un poco de CSS: cargan al instante y cada una lleva al planificador del destino.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { toSuggestion } from '../ai/local'
import CatIcon from '../components/plan/CatIcon'
import { COUNTRY_INFO, isoFromFlag, needsAdapter } from '../data/countryInfo'
import { cityName, DESTINATIONS, INTERESTS, type Destination, type Interest } from '../data/destinations'
import { DEST_PHOTOS } from '../data/photos'
import { stayNightly, STAYS, type StayType } from '../data/stays'
import { type ActCat, organizeTrip, suggestionsFor, tripCalendar } from '../lib/activities'
import { baseFlight, estimate } from '../lib/budget'
import { dict, type Lang } from '../lib/i18n'
import { pennants, styleFor } from '../lib/roomStyle'
import { defaultTrip, type Trip, type TripMode } from '../lib/rooms'
import { STATIC_PATHS } from '../lib/sitePaths'
import { legalPages } from './legal'
import { guidePath, invitePath } from './slugs'

export interface Page {
  /** Ruta relativa a la base (sin barra inicial), p. ej. «guias/lisboa/» o «en/guides/lisbon/». */
  path: string
  html: string
}

const ORIGIN = 'MAD'
const DAYS = 3
const PEOPLE = 4
const LANGS: Lang[] = ['es', 'en']

/* ——— Textos de las guías en cada idioma ———
 * Las guías existen en español (guias/…) y en inglés (en/guides/…). Cada página enlaza a su gemela
 * (hreflang) y, si tu app está en el otro idioma, te lleva a ella: nunca se cambia de idioma al navegar.
 */
const MONTHS: Record<Lang, string[]> = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const WEEKDAYS: Record<Lang, string[]> = {
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
/** Listas temáticas por interés: nombre, título de la lista, emoji y carpeta (una por idioma). */
const TAG: Record<Interest, { emoji: string } & Record<Lang, { name: string; list: string; slug: string }>> = {
  beach: { emoji: '🏖️', es: { name: 'Playa', list: 'Destinos de playa para ir con amigos', slug: 'playa' }, en: { name: 'Beach', list: 'Beach destinations for a trip with friends', slug: 'beach' } },
  culture: { emoji: '🏛️', es: { name: 'Cultura', list: 'Escapadas culturales: museos y ciudades con historia', slug: 'cultura' }, en: { name: 'Culture', list: 'Culture trips: museums and historic cities', slug: 'culture' } },
  party: { emoji: '🎉', es: { name: 'Fiesta', list: 'Destinos para ir de fiesta con amigos', slug: 'fiesta' }, en: { name: 'Nightlife', list: 'Party destinations for a trip with friends', slug: 'nightlife' } },
  nature: { emoji: '🥾', es: { name: 'Naturaleza', list: 'Escapadas de naturaleza y senderismo', slug: 'naturaleza' }, en: { name: 'Nature', list: 'Nature and hiking getaways', slug: 'nature' } },
  food: { emoji: '🍽️', es: { name: 'Gastronomía', list: 'Destinos para comer de lujo', slug: 'gastronomia' }, en: { name: 'Food', list: 'Destinations to eat like royalty', slug: 'food' } },
  adventure: { emoji: '🧗', es: { name: 'Aventura', list: 'Viajes de aventura en grupo', slug: 'aventura' }, en: { name: 'Adventure', list: 'Adventure trips for groups', slug: 'adventure' } },
  snow: { emoji: '⛷️', es: { name: 'Nieve', list: 'Destinos de nieve y esquí', slug: 'nieve' }, en: { name: 'Snow', list: 'Snow and ski destinations', slug: 'snow' } },
  city: { emoji: '🏙️', es: { name: 'Ciudad', list: 'Escapadas urbanas de fin de semana', slug: 'ciudad' }, en: { name: 'City', list: 'City breaks for the weekend', slug: 'city-breaks' } },
}

const TX = {
  es: {
    locale: 'es_ES', allYear: 'todo el año', guides: 'Guías', trips: 'Viajes', world: 'Mi mundo', profile: 'Perfil', privacy: 'Privacidad', terms: 'Términos', allGuides: 'Todas las guías',
    other: 'English', footer: `Precios orientativos para ${DAYS} días y ${PEOPLE} personas saliendo de Madrid (vuelo, alojamiento, comida y planes). Fotos: Wikimedia Commons.`,
    days: 'días', perPersonNight: '/pers. y noche', perPerson: 'por persona', free: 'Gratis', mustSee: 'Imprescindible', arrival: 'llegada y paseo libre',
    inviteTitle: (c: string) => `Te invitan a un viaje a ${c}`, inviteDesc: 'Únete al grupo en VibeNest: votad fechas y planes, cada uno pone su presupuesto en secreto y el viaje se organiza solo. Gratis y sin registrarse.', inviteOpen: 'Abrir la invitación',
    houseOf: (c: string) => `Vuestra casa en ${c}`, houseTitle: (style: string) => `Una casa ${style.toLowerCase()}`,
    houseText: 'En VibeNest cada destino tiene su propia casa, y cada objeto es una parte del viaje. Tocad uno para ver qué abre.',
    houseWait: 'Preparando la casa…', houseHint: 'Toca la maleta, la hucha, la pizarra o las camas', houseCta: 'Montar el viaje y decorar la casa',
    parts: ['Vuelo', 'Alojamiento', 'Comida', 'Planes y transporte'], modes: ['Ahorrando', 'Equilibrado', 'Con caprichos'],
    title: (c: string, p: string) => `${c} con amigos: qué hacer y cuánto cuesta (${p} en ${DAYS} días)`,
    description: (c: string, mid: string, low: string, months: string) => `Guía de ${c} para ir en grupo: ${DAYS} días por unos ${mid} por persona (${low} ahorrando), mejores planes, plan de fin de semana, dónde dormir y mejor época (${months}).`,
    h1: (c: string) => `${c} en grupo: qué hacer y cuánto cuesta`,
    intro: (c: string, country: string, tags: string) => `${c} (${country}) es un destino de ${tags}. Aquí tienes lo que cuesta de verdad una escapada de ${DAYS} días con amigos desde Madrid, los mejores planes y un plan de fin de semana listo para usar.`,
    daily: 'Gasto al día', flight: 'Vuelo desde Madrid', roundTrip: 'i/v', season: 'Mejor época', plugs: 'Moneda y enchufes', euro: 'Euro', adapter: 'adaptador', likeSpain: 'como en España',
    costH: (c: string) => `¿Cuánto cuesta ${DAYS} días en ${c}?`, group: `el grupo de ${PEOPLE}`,
    todo: (c: string) => `Qué hacer en ${c}`, weekend: 'Plan para un fin de semana', weekendNote: 'Repartido para no agobiar: lo fuerte en sábado, la fiesta viernes o sábado por la noche.',
    sleep: 'Dónde dormir en grupo', related: (c: string) => `Si os gusta ${c}, mirad también`,
    planH: (c: string) => `Planificad ${c} con vuestro grupo`, planText: 'El viaje sale ya montado: plan por días, presupuesto y alojamiento. Mandadlo por WhatsApp y que cada uno vote fechas, planes y su presupuesto (en secreto). Sin registrarse.',
    planBtn: 'Planificar este viaje', planGroup: 'Planificar con mi grupo',
    month: (m: string, n: number) => ({ short: `En ${m}`, title: `${n} escapadas para ${m} desde España (con precios)`, h1: `Escapadas en ${m}: ${n} destinos en su mejor época`, intro: `Destinos que están en su mejor momento en ${m}, ordenados por lo que cuesta un viaje de ${DAYS} días por persona.`, slug: `escapadas-${m}` }),
    tagTitle: (list: string, n: number) => `${list} (${n} ideas con precios)`, tagIntro: (n: number) => `${n} destinos ordenados de más barato a más caro, con su mejor época y lo que cuesta ir ${DAYS} días.`,
    cheap: (n: number) => ({ short: '💸 Baratas', title: `Las ${n} escapadas más baratas desde España`, h1: `Escapadas baratas: las ${n} más económicas desde España`, intro: `Vuelo, alojamiento, comida y planes incluidos: lo que cuesta de verdad una escapada de ${DAYS} días por persona.`, slug: 'escapadas-baratas' }),
    spain: (n: number) => ({ short: '🇪🇸 Por España', title: `${n} escapadas por España con amigos`, h1: 'Escapadas por España con amigos', intro: `${n} destinos nacionales con precios de ${DAYS} días, mejores planes y época.`, slug: 'escapadas-espana' }),
    more: 'Más ideas', indexH1: '¿A dónde os escapáis?', indexIntro: (n: number) => `${n} guías para viajar con amigos: qué hacer, cuánto cuesta de verdad y un plan listo para mandar al grupo.`,
    search: 'Busca ciudad o país', searchLabel: 'Buscar destino', start: 'Ideas para empezar', goodFor: (m: string) => `Buenas para ${m}`, seeAll: (n: number) => `Ver las ${n} →`, allDest: 'Todos los destinos',
    knowWhere: '¿Ya sabéis a dónde?', oneMinute: 'Plan y grupo en 1 minuto', planTrip: 'Planificar un viaje',
    indexTitle: 'Guías para viajar con amigos: destinos, precios y planes | VibeNest', indexDesc: (n: number) => `${n} destinos con lo que cuesta de verdad ir con amigos, los mejores planes y un plan de fin de semana.`,
  },
  en: {
    locale: 'en_GB', allYear: 'all year', guides: 'Guides', trips: 'Trips', world: 'My world', profile: 'Profile', privacy: 'Privacy', terms: 'Terms', allGuides: 'All guides',
    other: 'Español', footer: `Rough prices for ${DAYS} days and ${PEOPLE} people from Madrid (flight, stay, food and activities). Photos: Wikimedia Commons.`,
    days: 'days', perPersonNight: '/person/night', perPerson: 'per person', free: 'Free', mustSee: 'Must-see', arrival: 'arrival and a free stroll',
    inviteTitle: (c: string) => `You're invited on a trip to ${c}`, inviteDesc: 'Join the group on VibeNest: vote on dates and plans, everyone sets their budget in secret and the trip plans itself. Free, no sign-up.', inviteOpen: 'Open the invite',
    houseOf: (c: string) => `Your house in ${c}`, houseTitle: (style: string) => `A ${style.toLowerCase()} house`,
    houseText: 'In VibeNest every destination has its own house, and every object is a part of the trip. Tap one to see what it opens.',
    houseWait: 'Getting the house ready…', houseHint: 'Tap the suitcase, the piggy bank, the whiteboard or the beds', houseCta: 'Set up the trip and decorate the house',
    parts: ['Flight', 'Stay', 'Food', 'Activities and transport'], modes: ['On a budget', 'Balanced', 'Treat yourselves'],
    title: (c: string, p: string) => `${c} with friends: what to do and what it costs (${p} for ${DAYS} days)`,
    description: (c: string, mid: string, low: string, months: string) => `A guide to ${c} for groups: ${DAYS} days for about ${mid} per person (${low} on a budget), the best things to do, a weekend plan, where to stay and the best time to go (${months}).`,
    h1: (c: string) => `${c} as a group: what to do and what it costs`,
    intro: (c: string, country: string, tags: string) => `${c} (${country}) is a destination for ${tags}. Here’s what a ${DAYS}-day trip with friends from Madrid really costs, the best things to do and a ready-made weekend plan.`,
    daily: 'Daily spend', flight: 'Flight from Madrid', roundTrip: 'return', season: 'Best time', plugs: 'Currency and plugs', euro: 'Euro', adapter: 'adapter', likeSpain: 'same as Spain',
    costH: (c: string) => `How much do ${DAYS} days in ${c} cost?`, group: `for a group of ${PEOPLE}`,
    todo: (c: string) => `Things to do in ${c}`, weekend: 'A weekend plan', weekendNote: 'Spread out so nobody burns out: the big stuff on Saturday, nights out on Friday or Saturday.',
    sleep: 'Where to stay as a group', related: (c: string) => `If you like ${c}, also look at`,
    planH: (c: string) => `Plan ${c} with your group`, planText: 'The trip comes ready-made: day-by-day plan, budget and where to stay. Send it on WhatsApp and everyone votes on dates, plans and their budget (secretly). No sign-up.',
    planBtn: 'Plan this trip', planGroup: 'Plan with my group',
    month: (m: string, n: number) => ({ short: `In ${m}`, title: `${n} getaways for ${m} (with prices)`, h1: `Getaways in ${m}: ${n} destinations at their best`, intro: `Destinations at their best in ${m}, sorted by what a ${DAYS}-day trip costs per person.`, slug: `getaways-${m.toLowerCase()}` }),
    tagTitle: (list: string, n: number) => `${list} (${n} ideas with prices)`, tagIntro: (n: number) => `${n} destinations from cheapest to most expensive, with their best season and the cost of ${DAYS} days.`,
    cheap: (n: number) => ({ short: '💸 Cheap', title: `The ${n} cheapest getaways from Spain`, h1: `Cheap getaways: the ${n} most affordable from Spain`, intro: `Flight, stay, food and activities included: what a ${DAYS}-day getaway really costs per person.`, slug: 'cheap-getaways' }),
    spain: (n: number) => ({ short: '🇪🇸 Around Spain', title: `${n} trips around Spain with friends`, h1: 'Trips around Spain with friends', intro: `${n} destinations in Spain with ${DAYS}-day prices, the best plans and season.`, slug: 'spain' }),
    more: 'More ideas', indexH1: 'Where are you off to?', indexIntro: (n: number) => `${n} guides for travelling with friends: what to do, what it really costs and a plan ready to send to the group.`,
    search: 'Search a city or country', searchLabel: 'Search destination', start: 'Ideas to get started', goodFor: (m: string) => `Great in ${m}`, seeAll: (n: number) => `See all ${n} →`, allDest: 'All destinations',
    knowWhere: 'Know where you’re going?', oneMinute: 'Plan and group in 1 minute', planTrip: 'Plan a trip',
    indexTitle: 'Guides for travelling with friends: destinations, prices and plans | VibeNest', indexDesc: (n: number) => `${n} destinations with what it really costs to go with friends, the best things to do and a weekend plan.`,
  },
} satisfies Record<Lang, unknown>

/** Texto seguro dentro de HTML. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const eur = (n: number, lang: Lang) => Math.round(n).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

/** Coste de una escapada de 3 días para 4 personas desde Madrid. */
const cost = (d: Destination, mode: TripMode = 'mid') => estimate(d, { mode, days: DAYS, people: PEOPLE, airport: ORIGIN })

/** «mar–jun · sep–oct»: meses recomendados agrupados en tramos. */
function monthRanges(months: number[], lang: Lang): string {
  if (months.length === 12) return TX[lang].allYear
  const short = (m: number) => MONTHS[lang][m - 1].slice(0, 3)
  const set = new Set(months)
  const out: string[] = []
  for (let m = 1; m <= 12; m++) {
    if (!set.has(m) || set.has(((m + 10) % 12) + 1)) continue // solo inicios de tramo
    let e = m
    while (set.has((e % 12) + 1) && (e % 12) + 1 !== m) e = (e % 12) + 1
    out.push(e === m ? short(m) : `${short(m)}–${short(e)}`)
  }
  return out.join(' · ')
}

/* ——— Plantilla común ———
 * Las guías usan la misma hoja de estilos que la app (la enlaza scripts/build-guides.mjs) y las mismas
 * clases que sus componentes: cabecera (AppHeader), barra inferior (BottomBar), tarjetas, botones y
 * chips. Así pasar de una guía a «Viajes» no cambia nada de aspecto, también en modo oscuro.
 */

/** Clases de los componentes de la app (src/components/ui), copiadas para el HTML estático. */
const C = {
  card: 'glass rounded-2xl p-4',
  btn: 'inline-flex items-center justify-center gap-2 rounded-xl bg-nest-solid px-5 py-3 font-medium text-white shadow-lg shadow-nest-600/30 transition hover:bg-nest-600',
  chip: 'rounded-full border border-ink/10 bg-surface px-3 py-1.5 text-sm whitespace-nowrap text-ink-2 transition hover:border-nest-400 hover:text-ink',
  label: 'text-xs font-medium tracking-wide text-ink-3 uppercase',
  big: 'text-lg font-semibold text-ink',
  h2: 'mt-10 mb-3 text-2xl font-semibold text-ink',
  row: 'glass my-2.5 flex items-center gap-3 rounded-2xl p-2.5 transition hover:shadow-md',
  small: 'text-sm text-ink-3',
}

/** Icono del tipo de plan: el mismo componente que en la app, pintado a HTML. */
const catIcon = (cat: ActCat) => renderToStaticMarkup(createElement(CatIcon, { cat }))

/** Iconos del menú (trazos de lucide, los mismos que en la app). */
const ICON = {
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  luggage: '<path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"/><path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"/><path d="M10 20h4"/><circle cx="16" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>',
  globe: '<path d="M21.54 15H17a2 2 0 0 0-2 2v4.54"/><path d="M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17"/><path d="M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"/><circle cx="12" cy="12" r="10"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
}
const svg = (paths: string, cls: string) =>
  `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

/** Las tres zonas de la app, igual que en su menú: Guías (la activa, salvo en las páginas legales) · Viajes · Mi mundo. */
const zones = (base: string, lang: Lang, guides = true) => ([
  [STATIC_PATHS[lang].guides, TX[lang].guides, ICON.compass, guides], ['', TX[lang].trips, ICON.luggage, false], ['#/mundo', TX[lang].world, ICON.globe, false],
] as const).map(([h, label, icon, on]) => ({ href: base + h, label, icon, on }))

/** Cabecera de la app: logo · zonas (en el ordenador) · tu avatar. */
const header = (base: string, lang: Lang, guides: boolean) => `<header class="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
<a href="${base}" class="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink"><img src="${base}favicon.svg" alt="" class="h-8 w-8 shrink-0" width="32" height="32"><span>VibeNest</span></a>
<nav aria-label="VibeNest" class="hidden rounded-xl bg-inset p-1 lg:flex">${zones(base, lang, guides).map((z) => `<a href="${z.href}"${z.on ? ' aria-current="page"' : ''} class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${z.on ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink'}">${svg(z.icon, 'h-4 w-4')} ${z.label}</a>`).join('')}</nav>
<a id="me" href="${base}#/perfil" aria-label="${TX[lang].profile}" title="${TX[lang].profile}" class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-inset font-semibold text-ink-2 transition hover:text-ink">${svg(ICON.user, 'h-5 w-5')}</a>
</header>`

/** Barra inferior del móvil, la misma que BottomBar. */
const tabs = (base: string, lang: Lang, guides: boolean) => `<nav aria-label="VibeNest" class="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface px-2 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] backdrop-blur-lg lg:hidden">${zones(base, lang, guides).map((z) => `<a href="${z.href}"${z.on ? ' aria-current="page"' : ''} class="flex min-w-0 flex-1 flex-col items-center gap-1 pt-2.5 pb-1.5 text-[11px] transition ${z.on ? 'text-ink' : 'text-ink-3 hover:text-ink'}"><span class="grid h-8 w-12 place-items-center rounded-full transition ${z.on ? 'bg-nest-500/25' : ''}">${svg(z.icon, `h-5 w-5${z.on ? ' text-accent' : ''}`)}</span><span class="max-w-full truncate px-1">${z.label}</span></a>`).join('')}</nav>`

/**
 * Antes de pintar: tu tema (claro u oscuro, como en la app) y, si tu app está en el otro idioma
 * (lo elegiste en tu perfil), la misma página en ese idioma. El enlace de idioma del pie guarda tu
 * elección antes de cambiar, así no rebota.
 */
const headJs = (lang: Lang, alt: string) =>
  `try{if(localStorage.getItem('vn.scheme')==='dark')document.documentElement.classList.add('dark');var l=localStorage.getItem('vn.lang');if(l&&l!=='${lang}')location.replace('${alt}')}catch(e){}`

/** Tu avatar arriba a la derecha, como en la app: color e inicial (o emoji) del perfil guardado en este navegador. */
const AVATAR_JS = `try{var p=JSON.parse(localStorage.getItem('vn.profile')||'null'),a=document.getElementById('me');if(p&&p.name&&a){a.textContent=p.emoji||p.name.charAt(0).toUpperCase();a.style.background=p.color;a.style.color='#020617';a.title=p.name}}catch(e){}`

/**
 * Estadísticas anónimas de las guías, igual que en la app (lib/track.ts): una visita al abrir y «guide_cta» al pulsar
 * planificar. Sin cookies ni identificadores: solo la página, la web de origen, móvil/ordenador e idioma.
 */
const TRACK_JS = (lang: Lang, base: string) => `(function(){var U=${JSON.stringify(import.meta.env.VITE_SUPABASE_URL ?? '')},K=${JSON.stringify(import.meta.env.VITE_SUPABASE_KEY ?? '')};if(!U||!K||navigator.webdriver)return;function t(n){var r=null;try{var h=document.referrer&&new URL(document.referrer).host;if(h&&h!==location.host)r=h}catch(e){}fetch(U+'/rest/v1/rpc/track',{method:'POST',keepalive:true,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify({p_name:n,p_path:location.pathname.slice(0,120),p_ref:n==='view'?r:null,p_device:matchMedia('(max-width: 768px)').matches?'m':'d',p_lang:'${lang}'})}).catch(function(){})}t('view');document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#/planificar"],a[href="${base}"]');if(a)t('guide_cta')})})()`

/** Lo poco que no son clases de la app: barras del presupuesto, la foto con degradado, la tira de banderines y el texto legal. */
const CSS = `
.bar{display:flex;align-items:center;gap:10px;font-size:15px;margin:6px 0}.bar span{width:120px;color:var(--ink-3)}.bar i{flex:1;height:8px;border-radius:4px;background:var(--inset);position:relative}
.bar i b{position:absolute;inset:0 auto 0 0;border-radius:4px;background:var(--color-nest-500)}.bar strong{width:72px;text-align:right}
.hero{position:relative;height:300px;border-radius:24px;overflow:hidden;background:var(--inset) center/cover}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(20,16,14,.65))}
.hero .flag{position:absolute;right:18px;bottom:14px;font-size:44px;z-index:1}
.thumb{width:72px;height:72px;border-radius:14px;flex-shrink:0;background:var(--inset) center/cover;display:grid;place-items:center;font-size:30px}
.flags{display:flex;height:14px}.flags i{flex:1;clip-path:polygon(0 0,100% 0,50% 100%)}
.room{position:relative;height:min(82vw,400px);margin:0 -18px;background:radial-gradient(circle at 50% 45%,var(--surface) 0,var(--inset) 70%);display:grid;place-items:center;font-size:64px;cursor:grab}
.room>div{position:absolute;inset:0}.room canvas{touch-action:pan-y!important}
.room .wait{font-size:14px;color:var(--ink-3);text-align:center}.room .wait b{display:block;font-size:56px;margin-bottom:6px}
.legal h1{margin:.5rem 0 1rem;font-size:2.25rem;font-weight:600;line-height:1.15}.legal .crumbs{font-size:.875rem;color:var(--ink-3)}.legal .crumbs a{text-decoration:none;color:var(--ink-3)}.legal .muted{color:var(--ink-3);font-size:.875rem}
.legal h2{margin:2rem 0 .5rem;font-size:1.5rem;font-weight:600}.legal p,.legal li{margin:.6rem 0;line-height:1.6;color:var(--ink-2)}.legal ul{list-style:disc;padding-left:1.25rem}.legal a{color:var(--accent);text-decoration:underline}
`

/** Marcador que scripts/build-guides.mjs cambia por la hoja de estilos de la app (lleva hash en el nombre). */
export const CSS_MARK = '<!--app-css-->'

interface Shell {
  base: string
  site: string
  lang: Lang
  path: string
  /** La misma página en el otro idioma. */
  alt: string
  title: string
  description: string
  image?: string
  body: string
  /** Barra fija con el botón de planificar (encima de la barra inferior). */
  cta?: string
  /** Si la página es de Guías (las legales no marcan ninguna zona). */
  guides?: boolean
  jsonLd?: object[]
}

function shell({ base, site, lang, path, alt, title, description, image, body, cta, guides = true, jsonLd = [] }: Shell): string {
  const tx = TX[lang]
  const other: Lang = lang === 'es' ? 'en' : 'es'
  const url = site + path
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>${headJs(lang, base + alt)}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${lang}" href="${url}"><link rel="alternate" hreflang="${other}" href="${site}${alt}"><link rel="alternate" hreflang="x-default" href="${site}${lang === 'es' ? path : alt}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image ?? `${site}og.jpg`)}"><meta name="twitter:card" content="summary_large_image"><meta property="og:site_name" content="VibeNest"><meta property="og:locale" content="${tx.locale}">
<meta name="theme-color" content="#faf6f0">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
${CSS_MARK}
<style>${CSS.replace(/\n/g, '')}</style>
${jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('')}
</head>
<body class="font-sans">
<div id="root">
${header(base, lang, guides)}
<script>${AVATAR_JS}</script>
<script>${TRACK_JS(lang, base)}</script>
<main class="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 ${cta ? 'pb-28' : 'pb-10'}">${body}
<footer class="mt-12 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-5 ${C.small}"><span class="w-full">${tx.footer}</span><span>© VibeNest</span><a class="hover:text-ink" href="${base}${STATIC_PATHS[lang].guides}">${tx.allGuides}</a><a class="hover:text-ink" href="${base}${STATIC_PATHS[lang].privacy}">${tx.privacy}</a><a class="hover:text-ink" href="${base}${STATIC_PATHS[lang].terms}">${tx.terms}</a><a class="hover:text-ink" href="${base}${STATIC_PATHS[lang].cookies}">Cookies</a><a class="hover:text-ink underline" href="${base}${alt}" hreflang="${other}" lang="${other}" data-lang onclick="try{localStorage.setItem('vn.lang','${other}')}catch(e){}">${tx.other}</a></footer>
</main>
${cta ? `<aside class="pointer-events-none fixed inset-x-0 bottom-(--navh) z-20 p-3 lg:border-t lg:border-line lg:bg-page/95 lg:p-4 lg:backdrop-blur"><div class="pointer-events-auto mx-auto flex max-w-3xl items-center gap-3">${cta}</div></aside>` : ''}
${tabs(base, lang, guides)}
</div>
<!--embed-->
</body>
</html>`
}

const crumbs = (base: string, lang: Lang, items: Array<[string, string?]>) =>
  `<nav class="${C.small}"><a class="hover:text-ink" href="${base}${STATIC_PATHS[lang].guides}">${TX[lang].guides}</a>${items.map(([t, h]) => ` › ${h ? `<a class="hover:text-ink" href="${base}${h}">${esc(t)}</a>` : esc(t)}`).join('')}</nav>`

const thumb = (d: Destination) => {
  const p = DEST_PHOTOS[d.id]
  return p ? `<span class="thumb" style="background-image:url('${esc(p)}')"></span>` : `<span class="thumb">${d.flag}</span>`
}

/** Fila de destino para las listas. */
const destRow = (base: string, lang: Lang, d: Destination, rank?: number) => {
  const c = cost(d)
  return `<a class="${C.row}" href="${base}${guidePath(d, lang)}">${rank ? `<b class="w-6 text-center text-ink-3">${rank}</b>` : ''}${thumb(d)}
<span class="min-w-0 flex-1"><b class="font-semibold">${d.flag} ${esc(cityName(d, lang))}</b><br><span class="${C.small}">${esc(d.country[lang])} · ${d.tags.slice(0, 3).map((t) => TAG[t][lang].name.toLowerCase()).join(', ')} · ${monthRanges(d.months, lang)}</span></span>
<span class="pr-2 text-right"><b class="font-semibold">≈ ${eur(c.perPerson, lang)}</b><br><span class="${C.small}">${DAYS} ${TX[lang].days}</span></span></a>`
}

/** Botón y resumen de la barra fija de planificar. */
/** Llamada a planificar: en PC, barra con el destino y el precio; en el móvil, solo el botón flotando sobre la barra de zonas (así no se apilan dos barras). */
const ctaBar = (title: string, sub: string, href: string, label: string) =>
  `<span class="hidden min-w-0 flex-1 text-sm lg:block"><b class="block truncate text-ink">${title}</b><span class="text-ink-3">${sub}</span></span><a class="${C.btn} max-lg:w-full max-lg:shadow-lg" href="${href}">${label}</a>`

/* ——— Invitación a un viaje ——— */

/**
 * Página de invitación de un destino (ver invitePath en slugs.ts): solo existe para que WhatsApp, Telegram o
 * iMessage enseñen «Te invitan a un viaje a Lisboa» con su foto. Al abrirla reenvía al viaje (el código va tras «#»).
 * No se indexa ni entra en el sitemap: no tiene contenido propio.
 */
function invitePage(base: string, site: string, lang: Lang, d: Destination): Page | undefined {
  const path = invitePath(d, lang)
  if (!path) return
  const tx = TX[lang]
  const title = `${d.flag} ${tx.inviteTitle(cityName(d, lang))}`
  const image = DEST_PHOTOS[d.id] ?? `${site}og.jpg`
  const guide = base + guidePath(d, lang)
  return {
    path,
    html: `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · VibeNest</title><meta name="robots" content="noindex">
<meta name="description" content="${esc(tx.inviteDesc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="VibeNest"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(tx.inviteDesc)}"><meta property="og:image" content="${esc(image)}"><meta property="og:url" content="${site}${path}">
<meta property="og:locale" content="${tx.locale}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#faf6f0">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<script>var c=location.hash.slice(1).toUpperCase();location.replace(/^[A-Z0-9-]{4,16}$/.test(c)?'${base}#/sala/'+c:'${guide}')</script>
</head><body style="background:#faf6f0;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0">
<a href="${guide}" style="color:#c24e31">${esc(tx.inviteOpen)}</a>
</body></html>`,
  }
}

/* ——— Guía de un destino ——— */

/** Marcador que scripts/build-guides.mjs cambia por el script que monta la casa 3D. */
export const EMBED_MARK = '<!--embed-->'

/**
 * La casa del destino: lo que hace distinta a VibeNest. El hueco lleva bandera y texto de reserva
 * (lo que ve Google y quien no tenga WebGL); src/guides/embed.ts monta la habitación 3D encima.
 */
function houseSection(d: Destination, lang: Lang, plannerUrl: string): string {
  const tx = TX[lang]
  const style = styleFor(d)
  const flags = (pennants(d.flag) ?? ['#f0603c', '#ffffff', '#0ea5a3']).concat('#ffffff')
  const strip = Array.from({ length: 16 }, (_, i) => `<i style="background:${flags[i % flags.length]}"></i>`).join('')
  const city = cityName(d, lang)
  return `<section class="glass mt-7 mb-2 overflow-hidden rounded-3xl" aria-labelledby="casa">
<div class="flags" aria-hidden="true">${strip}</div>
<div class="px-[18px] pt-1.5 pb-[18px]">
<p class="${C.label} mt-2.5">${esc(tx.houseOf(city))}</p>
<h2 id="casa" class="mt-1 mb-1 text-2xl font-semibold">${esc(tx.houseTitle(dict[lang][`style_${style}`]))}</h2>
<p class="mb-2.5 text-ink-3">${tx.houseText}</p>
<div class="room" data-room data-city="${esc(city)}" data-flag="${d.flag}" data-tags="${d.tags.join(',')}" data-people="${PEOPLE}"><p class="wait"><b>${d.flag}</b>${tx.houseWait}</p></div>
<p class="mt-2.5 mb-3.5 min-h-11 rounded-xl bg-inset px-3.5 py-2.5 text-sm font-semibold" data-room-caption aria-live="polite">${tx.houseHint}</p>
<a class="${C.btn} w-full" href="${plannerUrl}">${tx.houseCta}</a>
</div></section>`
}

function guidePage(base: string, site: string, lang: Lang, d: Destination): Page {
  const tx = TX[lang]
  const other: Lang = lang === 'es' ? 'en' : 'es'
  const path = guidePath(d, lang)
  const city = cityName(d, lang)
  const country = d.country[lang]
  const s = toSuggestion(d, lang)
  const c = cost(d)
  const flight = Math.round(baseFlight(d, ORIGIN))
  const iso = isoFromFlag(d.flag)
  const info = iso ? COUNTRY_INFO[iso] : undefined
  const photo = DEST_PHOTOS[d.id]
  const ideas = suggestionsFor(s, lang).slice(0, 10)
  const money = (n: number) => eur(n, lang)

  // Plan de ejemplo para un fin de semana (viernes a domingo): el mismo reparto que usa la app.
  const trip: Trip = { ...defaultTrip(), start: '2027-01-15', end: '2027-01-17', travelers: PEOPLE, destination: s }
  const plan = organizeTrip(trip, [], lang, 'guide')
  const days = tripCalendar(trip).map((day, i) => ({
    name: WEEKDAYS[lang][day.date.getDay()],
    acts: plan.filter((a) => a.day === i).sort((a, b) => ['am', 'pm', 'night'].indexOf(a.slot ?? 'pm') - ['am', 'pm', 'night'].indexOf(b.slot ?? 'pm')),
  }))

  const parts: Array<[string, number]> = [[tx.parts[0], c.breakdown.travel], [tx.parts[1], c.breakdown.lodging], [tx.parts[2], c.breakdown.food], [tx.parts[3], c.breakdown.leisure + c.breakdown.local]]
  const maxPart = Math.max(...parts.map(([, v]) => v))
  const related = DESTINATIONS.filter((o) => o.id !== d.id && (o.flag === d.flag || (o.region === d.region && o.tags.some((t) => d.tags.includes(t)))))
    .sort((a, b) => Number(b.flag === d.flag) - Number(a.flag === d.flag) || cost(a).perPerson - cost(b).perPerson).slice(0, 4)
  const plannerUrl = `${base}#/planificar/${d.id}`

  const title = tx.title(city, money(c.perPerson))
  // Una sola cifra de referencia en título, descripción y cabecera (la equilibrada); la de ahorrar, como matiz.
  const description = tx.description(city, money(c.perPerson), money(cost(d, 'low').perPerson), monthRanges(d.months, lang))
  const MODES: TripMode[] = ['low', 'mid', 'high']

  const body = `
${crumbs(base, lang, [[country]])}
<h1 class="mt-2 mb-4 text-4xl font-semibold sm:text-5xl">${esc(tx.h1(city))}</h1>
<div class="hero" ${photo ? `style="background-image:url('${esc(photo)}')"` : ''} role="img" aria-label="${esc(city)}"><span class="flag">${d.flag}</span></div>
<p class="mt-4 text-ink-2">${esc(tx.intro(city, country, d.tags.map((t) => TAG[t][lang].name.toLowerCase()).join(', ')))}</p>
${houseSection(d, lang, plannerUrl)}
<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
<div class="${C.card}"><div class="${C.label}">${tx.daily}</div><div class="${C.big}">≈ ${money(d.daily)}</div></div>
<div class="${C.card}"><div class="${C.label}">${tx.flight}</div><div class="${C.big}">≈ ${money(flight)} ${tx.roundTrip}</div></div>
<div class="${C.card}"><div class="${C.label}">${tx.season}</div><div class="${C.big}">${monthRanges(d.months, lang)}</div></div>
${info ? `<div class="${C.card}"><div class="${C.label}">${tx.plugs}</div><div class="${C.big}">${info[0] === 'EUR' ? tx.euro : info[0]} · ${needsAdapter(info[1]) ? tx.adapter : tx.likeSpain}</div></div>` : ''}
</div>

<h2 class="${C.h2}">${esc(tx.costH(city))}</h2>
<div class="${C.card}">
<p style="margin:0 0 6px"><span class="text-2xl font-semibold">${money(c.perPerson)}</span> <span class="text-ink-3">${tx.perPerson} · ${money(c.total)} ${tx.group}</span></p>
${parts.map(([n, v]) => `<div class="bar"><span>${n}</span><i><b style="width:${Math.round((v / maxPart) * 100)}%"></b></i><strong>${money(v)}</strong></div>`).join('')}
<p class="${C.small} mt-2">${MODES.map((m, i) => `${tx.modes[i]}: ${money(cost(d, m).perPerson)}`).join(' · ')}</p>
</div>

<h2 class="${C.h2}">${esc(tx.todo(city))}</h2>
<ul class="${C.card} divide-y divide-line py-1">${ideas.map((a) => `<li class="flex items-center gap-3 py-3">${catIcon(a.cat)}<span class="flex-1"><b class="font-semibold">${esc(a.title)}</b><br><span class="${C.small}">${a.price ? `≈ ${money(a.price)} ${tx.perPerson}` : a.price === 0 ? tx.free : tx.mustSee}${a.hours ? ` · ${a.hours} h` : ''}</span></span></li>`).join('')}</ul>

<h2 class="${C.h2}">${tx.weekend}</h2>
<div class="${C.card}">${days.map((day) => `<p class="my-1.5"><b class="font-semibold capitalize">${day.name}</b> · ${day.acts.length ? day.acts.map((a) => esc(a.title)).join(' · ') : tx.arrival}</p>`).join('')}
<p class="${C.small} mt-2.5">${tx.weekendNote}</p></div>

<h2 class="${C.h2}">${tx.sleep}</h2>
${(['hostel', 'apartment', 'hotel'] as StayType[]).map((t) => `<div class="${C.row} px-4 py-3.5"><span class="flex-1"><b class="font-semibold">${STAYS[t].title[lang]}</b><br><span class="${C.small}">${STAYS[t].blurb[lang]}</span></span><b class="text-right font-semibold">≈ ${money(stayNightly(d.daily, t))}<span class="${C.small} font-normal"> ${tx.perPersonNight}</span></b></div>`).join('')}

${related.length ? `<h2 class="${C.h2}">${esc(tx.related(city))}</h2>${related.map((o) => destRow(base, lang, o)).join('')}` : ''}

<div class="mt-8 rounded-2xl bg-[#1f1a17] p-5 text-white"><h2 class="mb-1 text-2xl font-semibold">${esc(tx.planH(city))}</h2><p class="mb-4 text-[#d8cfc6]">${tx.planText}</p><a class="${C.btn}" href="${plannerUrl}">${tx.planBtn}</a></div>`
  const cta = ctaBar(`${d.flag} ${esc(city)}`, `≈ ${money(c.perPerson)} · ${DAYS} ${tx.days}`, plannerUrl, tx.planGroup)

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'TouristDestination', name: city, description, image: photo, geo: { '@type': 'GeoCoordinates', latitude: d.lat, longitude: d.lon }, containedInPlace: { '@type': 'Country', name: country } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.guides, item: `${site}${STATIC_PATHS[lang].guides}` }, { '@type': 'ListItem', position: 2, name: city, item: site + path }] },
  ]
  return { path, html: shell({ base, site, lang, path, alt: guidePath(d, other), title, description, image: photo, body, cta, jsonLd }) }
}

/* ——— Listas ——— */

interface ListText { path: string; title: string; h1: string; intro: string; short: string }
/** Una lista temática con sus textos en cada idioma (mismo orden en ambos, así se emparejan). */
interface ListDef { items: Destination[]; text: Record<Lang, ListText> }

function lists(): ListDef[] {
  const byCost = (a: Destination, b: Destination) => cost(a).perPerson - cost(b).perPerson
  /** Textos de los dos idiomas con su carpeta. */
  const both = (make: (lang: Lang) => Omit<ListText, 'path'> & { slug: string }): Record<Lang, ListText> =>
    Object.fromEntries(LANGS.map((lang) => {
      const { slug, ...t } = make(lang)
      return [lang, { ...t, path: `${STATIC_PATHS[lang].guides}${slug}/` }]
    })) as Record<Lang, ListText>

  const out: ListDef[] = MONTHS.es.map((_, i) => {
    const items = DESTINATIONS.filter((d) => d.months.includes(i + 1)).sort(byCost)
    return { items, text: both((lang) => TX[lang].month(MONTHS[lang][i], items.length)) }
  })
  for (const tag of INTERESTS) {
    const items = DESTINATIONS.filter((d) => d.tags.includes(tag)).sort(byCost)
    out.push({ items, text: both((lang) => {
      const t = TAG[tag][lang]
      return { slug: t.slug, short: `${TAG[tag].emoji} ${t.name}`, title: TX[lang].tagTitle(t.list, items.length), h1: t.list, intro: TX[lang].tagIntro(items.length) }
    }) })
  }
  const cheap = DESTINATIONS.filter((d) => d.region !== 'world').sort(byCost).slice(0, 30)
  out.push({ items: cheap, text: both((lang) => TX[lang].cheap(cheap.length)) })
  const spain = DESTINATIONS.filter((d) => d.region === 'spain').sort(byCost)
  out.push({ items: spain, text: both((lang) => TX[lang].spain(spain.length)) })
  return out
}

function listPage(base: string, site: string, lang: Lang, l: ListDef, all: ListDef[]): Page {
  const t = l.text[lang]
  const others = all.filter((o) => o !== l).slice(0, 12)
  const body = `${crumbs(base, lang, [[t.h1]])}
<h1 class="mt-2 mb-2 text-4xl font-semibold">${esc(t.h1)}</h1><p class="mb-4 text-ink-3">${esc(t.intro)}</p>
${l.items.map((d, i) => destRow(base, lang, d, i + 1)).join('')}
<h2 class="${C.h2}">${TX[lang].more}</h2><div class="flex flex-wrap gap-2">${others.map((o) => `<a class="${C.chip}" href="${base}${o.text[lang].path}">${esc(o.text[lang].short)}</a>`).join('')}</div>`
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: t.h1, itemListElement: l.items.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: site + guidePath(d, lang), name: cityName(d, lang) })) }]
  return { path: t.path, html: shell({ base, site, lang, path: t.path, alt: l.text[lang === 'es' ? 'en' : 'es'].path, title: t.title, description: t.intro, body, jsonLd }) }
}

/** Portada de las guías: buscador, listas y todos los destinos por país. */
function indexPage(base: string, site: string, lang: Lang, all: ListDef[]): Page {
  const tx = TX[lang]
  const m = new Date().getMonth()
  const month = all[m]
  const byCountry = new Map<string, Destination[]>()
  for (const d of DESTINATIONS) {
    const key = `${d.flag} ${d.country[lang]}`
    byCountry.set(key, [...(byCountry.get(key) ?? []), d])
  }
  const body = `<h1 class="mt-2 mb-2 text-4xl font-semibold sm:text-5xl">${tx.indexH1}</h1>
<p class="mb-5 text-ink-3">${tx.indexIntro(DESTINATIONS.length)}</p>
<input class="block w-full rounded-xl border border-ink/10 bg-inset px-4 py-3 text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" type="search" placeholder="${tx.search}" aria-label="${tx.searchLabel}" oninput="var q=this.value.toLowerCase();document.querySelectorAll('[data-q]').forEach(function(e){e.style.display=e.dataset.q.indexOf(q)<0?'none':''})">
<h2 class="${C.h2}">${tx.start}</h2><div class="flex flex-wrap gap-2">${all.map((l) => `<a class="${C.chip}" href="${base}${l.text[lang].path}">${esc(l.text[lang].short)}</a>`).join('')}</div>
<h2 class="${C.h2}">${tx.goodFor(MONTHS[lang][m])}</h2>${month.items.slice(0, 5).map((d) => destRow(base, lang, d)).join('')}
<p class="mt-2"><a class="font-medium text-accent hover:underline" href="${base}${month.text[lang].path}">${tx.seeAll(month.items.length)}</a></p>
<h2 class="${C.h2}">${tx.allDest}</h2>
${[...byCountry].sort(([a], [b]) => a.slice(5).localeCompare(b.slice(5), lang)).map(([country, ds]) => `<div data-q="${esc(`${country} ${ds.map((d) => `${d.city} ${d.cityEn}`).join(' ')}`.toLowerCase())}"><h3 class="mt-5 mb-2 font-semibold">${esc(country)}</h3><div class="flex flex-wrap gap-2">${ds.map((d) => `<a class="${C.chip}" href="${base}${guidePath(d, lang)}">${esc(cityName(d, lang))}</a>`).join('')}</div></div>`).join('')}`
  const cta = ctaBar(tx.knowWhere, tx.oneMinute, base, tx.planTrip)
  const path = STATIC_PATHS[lang].guides
  return { path, html: shell({ base, site, lang, path, alt: STATIC_PATHS[lang === 'es' ? 'en' : 'es'].guides, title: tx.indexTitle, description: tx.indexDesc(DESTINATIONS.length), body, cta }) }
}

/** Todas las páginas en los dos idiomas (guías, listas y legales) y el sitemap (se envía a Google Search Console; robots.txt solo vale en la raíz del dominio). `base` es la ruta de la app («/VibeNest/»); `site`, la URL pública completa. */
export function buildSite(base: string, site: string): Page[] {
  const all = lists()
  const pages = LANGS.flatMap((lang) => [
    indexPage(base, site, lang, all), ...DESTINATIONS.map((d) => guidePage(base, site, lang, d)),
    ...all.map((l) => listPage(base, site, lang, l, all)),
  ])
  // Privacidad, Términos y Cookies (src/guides/legal.ts) con la misma cabecera y pie.
  pages.push(...legalPages(base, site).map((l) => ({ path: l.path, html: shell({ ...l, guides: false, body: `<div class="legal">${l.body}</div>` }) })))
  const today = new Date().toISOString().slice(0, 10)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[{ path: '' }, ...pages].map((p) => `<url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`
  // Las invitaciones van fuera del sitemap (noindex).
  const invites = LANGS.flatMap((lang) => DESTINATIONS.map((d) => invitePage(base, site, lang, d)).filter((p): p is Page => !!p))
  return [...pages, ...invites, { path: 'sitemap.xml', html: sitemap }]
}
