/**
 * Guías públicas de VibeNest: una página HTML estática por destino y listas temáticas
 * («escapadas en enero», «destinos de playa», «escapadas baratas»…) más el sitemap.
 *
 * Se generan en el build (vite build --ssr + scripts/build-guides.mjs) a partir de los mismos datos
 * y cálculos que la app, para que Google pueda leerlas: la app usa rutas con # que no se indexan.
 * Son HTML plano con un poco de CSS: cargan al instante y cada una lleva al planificador del destino.
 */
import { toSuggestion } from '../ai/local'
import { COUNTRY_INFO, isoFromFlag, needsAdapter } from '../data/countryInfo'
import { DESTINATIONS, INTERESTS, type Destination, type Interest } from '../data/destinations'
import { DEST_PHOTOS } from '../data/photos'
import { stayNightly, STAYS, type StayType } from '../data/stays'
import { CAT_EMOJI, organizeTrip, suggestionsFor, tripCalendar } from '../lib/activities'
import { baseFlight, estimate } from '../lib/budget'
import { dict } from '../lib/i18n'
import { pennants, ROOM_STYLES, styleFor } from '../lib/roomStyle'
import { defaultTrip, type Trip, type TripMode } from '../lib/rooms'
import { guidePath } from './slugs'

export interface Page {
  /** Ruta relativa a la base (sin barra inicial), p. ej. «guias/lisboa/». */
  path: string
  html: string
}

const ORIGIN = 'MAD'
const DAYS = 3
const PEOPLE = 4
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const TAG: Record<Interest, { name: string; list: string; emoji: string }> = {
  beach: { name: 'Playa', list: 'Destinos de playa para ir con amigos', emoji: '🏖️' },
  culture: { name: 'Cultura', list: 'Escapadas culturales: museos y ciudades con historia', emoji: '🏛️' },
  party: { name: 'Fiesta', list: 'Destinos para ir de fiesta con amigos', emoji: '🎉' },
  nature: { name: 'Naturaleza', list: 'Escapadas de naturaleza y senderismo', emoji: '🥾' },
  food: { name: 'Gastronomía', list: 'Destinos para comer de lujo', emoji: '🍽️' },
  adventure: { name: 'Aventura', list: 'Viajes de aventura en grupo', emoji: '🧗' },
  snow: { name: 'Nieve', list: 'Destinos de nieve y esquí', emoji: '⛷️' },
  city: { name: 'Ciudad', list: 'Escapadas urbanas de fin de semana', emoji: '🏙️' },
}
const MODES: Array<[TripMode, string]> = [['low', 'Ahorrando'], ['mid', 'Equilibrado'], ['high', 'Con caprichos']]

/** Texto seguro dentro de HTML. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const eur = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`


/** Coste de una escapada de 3 días para 4 personas desde Madrid. */
const cost = (d: Destination, mode: TripMode = 'mid') => estimate(d, { mode, days: DAYS, people: PEOPLE, airport: ORIGIN })

/** «mar–jun · sep–oct»: meses recomendados agrupados en tramos. */
function monthRanges(months: number[]): string {
  if (months.length === 12) return 'todo el año'
  const set = new Set(months)
  const out: string[] = []
  for (let m = 1; m <= 12; m++) {
    if (!set.has(m) || set.has(((m + 10) % 12) + 1)) continue // solo inicios de tramo
    let e = m
    while (set.has((e % 12) + 1) && (e % 12) + 1 !== m) e = (e % 12) + 1
    out.push(e === m ? MONTHS[m - 1].slice(0, 3) : `${MONTHS[m - 1].slice(0, 3)}–${MONTHS[e - 1].slice(0, 3)}`)
  }
  return out.join(' · ')
}

/* ——— Plantilla común ——— */

/** Iconos de la barra inferior (trazos de lucide, los mismos que en la app). */
const ICON = {
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  luggage: '<path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"/><path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"/><path d="M10 20h4"/><circle cx="16" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
}

/** La misma barra inferior del móvil que en la app (Guías · Viajes · Perfil), con Guías marcada. */
const tabs = (base: string) => `<nav class="tabs" aria-label="VibeNest">${([
  ['guias/', 'Guías', ICON.compass, true], ['', 'Viajes', ICON.luggage, false], ['#/perfil', 'Perfil', ICON.user, false],
] as const).map(([h, label, svg, on]) => `<a href="${base}${h}"${on ? ' aria-current="page"' : ''}><i><svg viewBox="0 0 24 24">${svg}</svg></i>${label}</a>`).join('')}</nav>`

const CSS = `
*{box-sizing:border-box}:root{--navh:calc(62px + env(safe-area-inset-bottom))}body{padding-bottom:var(--navh);margin:0;background:#faf6f0;color:#1f1a17;font:16px/1.55 Inter,system-ui,sans-serif}
a{color:inherit}main{max-width:760px;margin:0 auto;padding:0 20px 120px}
.top{max-width:760px;margin:0 auto;padding:16px 20px;display:flex;align-items:center;justify-content:space-between}
.logo{display:flex;gap:8px;align-items:center;font-weight:700;text-decoration:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:16px;background:#c2410c;color:#fff;font-weight:600;text-decoration:none}
.btn.ghost{background:#fff;color:#1f1a17;border:1px solid #ebe3d9}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:600;line-height:1.15}h1{font-size:clamp(30px,6vw,44px);margin:.2em 0 .3em}h2{font-size:24px;margin:1.6em 0 .5em}
.muted{color:#6b5f57}.small{font-size:13px}.crumbs{font-size:14px;color:#6b5f57}.crumbs a{text-decoration:none}
.hero{position:relative;height:300px;border-radius:24px;overflow:hidden;background:#d9c9b6 center/cover;margin-top:8px}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(20,16,14,.65))}
.hero .flag{position:absolute;right:18px;bottom:14px;font-size:44px;z-index:1}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.card{background:#fff;border-radius:18px;box-shadow:0 1px 2px rgba(31,26,23,.06),0 8px 24px rgba(31,26,23,.05);padding:14px 16px}
.label{font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#6b5f57}.big{font-weight:700;font-size:19px}
.bar{display:flex;align-items:center;gap:10px;font-size:15px;margin:6px 0}.bar span{width:110px;color:#6b5f57}.bar i{flex:1;height:8px;border-radius:4px;background:#efe6da;position:relative}
.bar i b{position:absolute;inset:0 auto 0 0;border-radius:4px;background:#f0603c}.bar strong{width:64px;text-align:right}
ul.list{list-style:none;padding:0;margin:0}ul.list li{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid #efe6da}
.row{display:flex;gap:14px;align-items:center;background:#fff;border-radius:18px;padding:10px;margin:10px 0;text-decoration:none}
.thumb{width:72px;height:72px;border-radius:14px;flex-shrink:0;background:#e9dccb center/cover;display:grid;place-items:center;font-size:30px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{border-radius:999px;padding:7px 13px;background:#fff;border:1px solid #ebe3d9;font-size:14px;text-decoration:none;white-space:nowrap}
.cta{position:fixed;left:0;right:0;bottom:var(--navh);padding:12px 20px 20px;background:rgba(250,246,240,.95);border-top:1px solid #ebe3d9;backdrop-filter:blur(8px)}
.cta div{max-width:760px;margin:0 auto;display:flex;gap:12px;align-items:center}.cta .btn{flex:1}
.tabs{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;background:rgba(255,255,255,.96);border-top:1px solid #ebe3d9;padding-bottom:env(safe-area-inset-bottom);backdrop-filter:blur(12px)}
.tabs a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;font-size:11px;color:#6b5f57;text-decoration:none}
.tabs i{display:grid;place-items:center;width:48px;height:32px;border-radius:99px}.tabs svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tabs a[aria-current]{color:#1f1a17}.tabs a[aria-current] i{background:rgba(240,96,60,.2);color:#c2410c}
.top nav{display:none;gap:8px}
@media(min-width:1024px){:root{--navh:0px}.tabs{display:none}.top nav{display:flex}}
footer{max-width:760px;margin:40px auto 0;padding:0 20px;font-size:13px;color:#6b5f57}
.house{margin:28px 0 8px;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(31,26,23,.06),0 8px 24px rgba(31,26,23,.05)}
.house .flags{display:flex;height:14px}.house .flags i{flex:1;clip-path:polygon(0 0,100% 0,50% 100%)}
.house .in{padding:6px 18px 18px}.house h2{margin:.3em 0 .2em}
.room{position:relative;height:min(82vw,400px);margin:0 -18px;background:radial-gradient(circle at 50% 45%,#fff 0,#f3ebe0 70%);display:grid;place-items:center;font-size:64px;cursor:grab}
.room>div{position:absolute;inset:0}.room canvas{touch-action:pan-y!important}
.room .wait{font-size:14px;color:#6b5f57;text-align:center}.room .wait b{display:block;font-size:56px;margin-bottom:6px}
.caption{min-height:44px;margin:10px 0 14px;padding:10px 14px;border-radius:14px;background:#faf6f0;font-size:14px;font-weight:600}
input.search{width:100%;min-height:50px;border-radius:16px;border:1px solid #ebe3d9;padding:0 16px;font:inherit;background:#fff}
`

interface Shell {
  base: string
  site: string
  path: string
  title: string
  description: string
  image?: string
  body: string
  jsonLd?: object[]
}

function shell({ base, site, path, title, description, image, body, jsonLd = [] }: Shell): string {
  const url = site + path
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image ?? `${site}og.jpg`)}"><meta name="twitter:card" content="summary_large_image"><meta property="og:site_name" content="VibeNest"><meta property="og:locale" content="es_ES">
<meta name="theme-color" content="#faf6f0">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;600;700&display=swap">
<style>${CSS.replace(/\n/g, '')}</style>
${jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('')}
</head>
<body>
<header class="top"><a class="logo" href="${base}guias/"><img src="${base}favicon.svg" width="28" height="28" alt="">VibeNest</a><nav><a class="btn ghost" href="${base}">Mis viajes</a><a class="btn ghost" href="${base}#/perfil">Perfil</a></nav></header>
<main>${body}</main>
<footer><p>Precios orientativos para ${DAYS} días y ${PEOPLE} personas saliendo de Madrid (vuelo, alojamiento, comida y planes). Fotos: Wikimedia Commons. <a href="${base}guias/">Todas las guías</a> · <a href="${base}privacidad/">Privacidad</a></p></footer>
${tabs(base)}
<!--embed-->
</body>
</html>`
}

const crumbs = (base: string, items: Array<[string, string?]>) =>
  `<nav class="crumbs"><a href="${base}guias/">Guías</a>${items.map(([t, h]) => ` › ${h ? `<a href="${base}${h}">${esc(t)}</a>` : esc(t)}`).join('')}</nav>`

const thumb = (d: Destination) => {
  const p = DEST_PHOTOS[d.id]
  return p ? `<span class="thumb" style="background-image:url('${esc(p)}')"></span>` : `<span class="thumb">${d.flag}</span>`
}

/** Fila de destino para las listas. */
const destRow = (base: string, d: Destination, rank?: number) => {
  const c = cost(d)
  return `<a class="row" href="${base}${guidePath(d)}">${rank ? `<b class="muted" style="width:22px;text-align:center">${rank}</b>` : ''}${thumb(d)}
<span style="flex:1"><b>${d.flag} ${esc(d.city)}</b><br><span class="muted small">${esc(d.country.es)} · ${d.tags.slice(0, 3).map((t) => TAG[t].name.toLowerCase()).join(', ')} · ${monthRanges(d.months)}</span></span>
<span style="text-align:right"><b>≈ ${eur(c.perPerson)}</b><br><span class="muted small">${DAYS} días</span></span></a>`
}

/* ——— Guía de un destino ——— */

/** Marcador que scripts/build-guides.mjs cambia por el script que monta la casa 3D. */
export const EMBED_MARK = '<!--embed-->'

/**
 * La casa del destino: lo que hace distinta a VibeNest. El hueco lleva bandera y texto de reserva
 * (lo que ve Google y quien no tenga WebGL); src/guides/embed.ts monta la habitación 3D encima.
 */
function houseSection(d: Destination, plannerUrl: string): string {
  const style = styleFor(d)
  const name = dict.es[`style_${style}`].toLowerCase()
  const flags = (pennants(d.flag) ?? ['#f0603c', '#ffffff', '#0ea5a3']).concat('#ffffff')
  const strip = Array.from({ length: 16 }, (_, i) => `<i style="background:${flags[i % flags.length]}"></i>`).join('')
  return `<section class="house" aria-labelledby="casa">
<div class="flags" aria-hidden="true">${strip}</div>
<div class="in">
<p class="label" style="margin:10px 0 0">Vuestra casa en ${esc(d.city)}</p>
<h2 id="casa">Una casa ${esc(name)} ${ROOM_STYLES[style].icon}</h2>
<p class="muted" style="margin:0 0 10px">En VibeNest cada destino tiene su propia casa, y cada objeto es una parte del viaje. Tocad uno para ver qué abre.</p>
<div class="room" data-room data-city="${esc(d.city)}" data-flag="${d.flag}" data-tags="${d.tags.join(',')}" data-people="${PEOPLE}"><p class="wait"><b>${d.flag}</b>Preparando la casa…</p></div>
<p class="caption" data-room-caption aria-live="polite">👆 Toca la maleta, la hucha, la pizarra o las camas</p>
<a class="btn" style="width:100%" href="${plannerUrl}">Montar el viaje y decorar la casa</a>
</div></section>`
}

function guidePage(base: string, site: string, d: Destination): Page {
  const path = guidePath(d)
  const s = toSuggestion(d, 'es')
  const c = cost(d)
  const flight = Math.round(baseFlight(d, ORIGIN))
  const iso = isoFromFlag(d.flag)
  const info = iso ? COUNTRY_INFO[iso] : undefined
  const photo = DEST_PHOTOS[d.id]
  const ideas = suggestionsFor(s, 'es').slice(0, 10)

  // Plan de ejemplo para un fin de semana (viernes a domingo): el mismo reparto que usa la app.
  const trip: Trip = { ...defaultTrip(), start: '2027-01-15', end: '2027-01-17', travelers: PEOPLE, destination: s }
  const plan = organizeTrip(trip, [], 'es', 'guide')
  const days = tripCalendar(trip).map((day, i) => ({
    name: WEEKDAYS[day.date.getDay()],
    acts: plan.filter((a) => a.day === i).sort((a, b) => ['am', 'pm', 'night'].indexOf(a.slot ?? 'pm') - ['am', 'pm', 'night'].indexOf(b.slot ?? 'pm')),
  }))

  const parts: Array<[string, number]> = [['Vuelo', c.breakdown.travel], ['Alojamiento', c.breakdown.lodging], ['Comida', c.breakdown.food], ['Planes y transporte', c.breakdown.leisure + c.breakdown.local]]
  const maxPart = Math.max(...parts.map(([, v]) => v))
  const related = DESTINATIONS.filter((o) => o.id !== d.id && (o.flag === d.flag || (o.region === d.region && o.tags.some((t) => d.tags.includes(t)))))
    .sort((a, b) => Number(b.flag === d.flag) - Number(a.flag === d.flag) || cost(a).perPerson - cost(b).perPerson).slice(0, 4)
  const plannerUrl = `${base}#/planificar/${d.id}`

  const title = `${d.city} con amigos: qué hacer y cuánto cuesta (${eur(c.perPerson)} en ${DAYS} días)`
  const description = `Guía de ${d.city} para ir en grupo: presupuesto de ${DAYS} días desde ${eur(cost(d, 'low').perPerson)}, mejores planes, plan de fin de semana, dónde dormir y mejor época (${monthRanges(d.months)}).`

  const body = `
${crumbs(base, [[d.country.es]])}
<h1>${esc(d.city)} en grupo: qué hacer y cuánto cuesta</h1>
<div class="hero" ${photo ? `style="background-image:url('${esc(photo)}')"` : ''} role="img" aria-label="${esc(d.city)}"><span class="flag">${d.flag}</span></div>
<p class="muted">${esc(d.city)} (${esc(d.country.es)}) es un destino de ${d.tags.map((t) => TAG[t].name.toLowerCase()).join(', ')}. Aquí tienes lo que cuesta de verdad una escapada de ${DAYS} días con amigos desde Madrid, los mejores planes y un plan de fin de semana listo para usar.</p>
${houseSection(d, plannerUrl)}
<div class="grid">
<div class="card"><div class="label">Gasto al día</div><div class="big">≈ ${eur(d.daily)}</div></div>
<div class="card"><div class="label">Vuelo desde Madrid</div><div class="big">≈ ${eur(flight)} i/v</div></div>
<div class="card"><div class="label">Mejor época</div><div class="big">${monthRanges(d.months)}</div></div>
${info ? `<div class="card"><div class="label">Moneda y enchufes</div><div class="big">${info[0] === 'EUR' ? 'Euro' : info[0]} · ${needsAdapter(info[1]) ? 'adaptador' : 'como en España'}</div></div>` : ''}
</div>

<h2>¿Cuánto cuesta ${DAYS} días en ${esc(d.city)}?</h2>
<div class="card">
<p style="margin:0 0 6px"><span class="big">${eur(c.perPerson)}</span> <span class="muted">por persona · ${eur(c.total)} el grupo de ${PEOPLE}</span></p>
${parts.map(([n, v]) => `<div class="bar"><span>${n}</span><i><b style="width:${Math.round((v / maxPart) * 100)}%"></b></i><strong>${eur(v)}</strong></div>`).join('')}
<p class="muted small" style="margin:8px 0 0">${MODES.map(([m, n]) => `${n}: ${eur(cost(d, m).perPerson)}`).join(' · ')}</p>
</div>

<h2>Qué hacer en ${esc(d.city)}</h2>
<ul class="list">${ideas.map((a) => `<li><span style="font-size:22px">${CAT_EMOJI[a.cat]}</span><span style="flex:1"><b>${esc(a.title)}</b><br><span class="muted small">${a.price ? `≈ ${eur(a.price)} por persona` : a.price === 0 ? 'Gratis' : 'Imprescindible'}${a.hours ? ` · ${a.hours} h` : ''}</span></span></li>`).join('')}</ul>

<h2>Plan para un fin de semana</h2>
<div class="card">${days.map((day) => `<p style="margin:6px 0"><b style="text-transform:capitalize">${day.name}</b> · ${day.acts.length ? day.acts.map((a) => esc(a.title)).join(' · ') : 'llegada y paseo libre'}</p>`).join('')}
<p class="muted small" style="margin:10px 0 0">Repartido para no agobiar: lo fuerte en sábado, la fiesta viernes o sábado por la noche.</p></div>

<h2>Dónde dormir en grupo</h2>
${(['hostel', 'apartment', 'hotel'] as StayType[]).map((t) => `<div class="row" style="padding:14px 16px"><span style="flex:1"><b>${STAYS[t].title.es}</b><br><span class="muted small">${STAYS[t].blurb.es}</span></span><b>≈ ${eur(stayNightly(d.daily, t))}<span class="muted small"> /pers. y noche</span></b></div>`).join('')}

${related.length ? `<h2>Si os gusta ${esc(d.city)}, mirad también</h2>${related.map((o) => destRow(base, o)).join('')}` : ''}

<div class="card" style="margin-top:28px;background:#1f1a17;color:#fff"><h2 style="margin:.2em 0">Planificad ${esc(d.city)} con vuestro grupo</h2><p style="color:#d8cfc6">El viaje sale ya montado: plan por días, presupuesto y alojamiento. Mandadlo por WhatsApp y que cada uno vote fechas, planes y su presupuesto (en secreto). Sin registrarse.</p><a class="btn" href="${plannerUrl}">Planificar este viaje</a></div>
<div class="cta"><div><span class="small"><b>${d.flag} ${esc(d.city)}</b><br><span class="muted">≈ ${eur(c.perPerson)} · ${DAYS} días</span></span><a class="btn" href="${plannerUrl}">Planificar con mi grupo</a></div></div>`

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'TouristDestination', name: d.city, description, image: photo, geo: { '@type': 'GeoCoordinates', latitude: d.lat, longitude: d.lon }, containedInPlace: { '@type': 'Country', name: d.country.es } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Guías', item: `${site}guias/` }, { '@type': 'ListItem', position: 2, name: d.city, item: site + path }] },
  ]
  return { path, html: shell({ base, site, path, title, description, image: photo, body, jsonLd }) }
}

/* ——— Listas ——— */

interface ListDef { path: string; title: string; h1: string; intro: string; items: Destination[]; short: string }

function lists(): ListDef[] {
  const byCost = (a: Destination, b: Destination) => cost(a).perPerson - cost(b).perPerson
  const out: ListDef[] = MONTHS.map((m, i) => {
    const items = DESTINATIONS.filter((d) => d.months.includes(i + 1)).sort(byCost)
    return { path: `guias/escapadas-${m}/`, short: `En ${m}`, items,
      title: `${items.length} escapadas para ${m} desde España (con precios)`, h1: `Escapadas en ${m}: ${items.length} destinos en su mejor época`,
      intro: `Destinos que están en su mejor momento en ${m}, ordenados por lo que cuesta un viaje de ${DAYS} días por persona.` }
  })
  for (const tag of INTERESTS) {
    const items = DESTINATIONS.filter((d) => d.tags.includes(tag)).sort(byCost)
    out.push({ path: `guias/${TAG[tag].name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}/`, short: `${TAG[tag].emoji} ${TAG[tag].name}`, items,
      title: `${TAG[tag].list} (${items.length} ideas con precios)`, h1: TAG[tag].list, intro: `${items.length} destinos ordenados de más barato a más caro, con su mejor época y lo que cuesta ir ${DAYS} días.` })
  }
  const cheap = DESTINATIONS.filter((d) => d.region !== 'world').sort(byCost).slice(0, 30)
  out.push({ path: 'guias/escapadas-baratas/', short: '💸 Baratas', items: cheap, title: `Las ${cheap.length} escapadas más baratas desde España`,
    h1: `Escapadas baratas: las ${cheap.length} más económicas desde España`, intro: `Vuelo, alojamiento, comida y planes incluidos: lo que cuesta de verdad una escapada de ${DAYS} días por persona.` })
  const spain = DESTINATIONS.filter((d) => d.region === 'spain').sort(byCost)
  out.push({ path: 'guias/escapadas-espana/', short: '🇪🇸 Por España', items: spain, title: `${spain.length} escapadas por España con amigos`,
    h1: `Escapadas por España con amigos`, intro: `${spain.length} destinos nacionales con precios de ${DAYS} días, mejores planes y época.` })
  return out
}

function listPage(base: string, site: string, l: ListDef, all: ListDef[]): Page {
  const others = all.filter((o) => o !== l).slice(0, 12)
  const body = `${crumbs(base, [[l.h1]])}
<h1>${esc(l.h1)}</h1><p class="muted">${esc(l.intro)}</p>
${l.items.map((d, i) => destRow(base, d, i + 1)).join('')}
<h2>Más ideas</h2><div class="chips">${others.map((o) => `<a class="chip" href="${base}${o.path}">${esc(o.short)}</a>`).join('')}</div>`
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: l.h1, itemListElement: l.items.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: site + guidePath(d), name: d.city })) }]
  return { path: l.path, html: shell({ base, site, path: l.path, title: l.title, description: l.intro, body, jsonLd }) }
}

/** Portada de las guías: buscador, listas y todos los destinos por país. */
function indexPage(base: string, site: string, all: ListDef[]): Page {
  const month = all[new Date().getMonth()]
  const byCountry = new Map<string, Destination[]>()
  for (const d of DESTINATIONS) byCountry.set(`${d.flag} ${d.country.es}`, [...(byCountry.get(`${d.flag} ${d.country.es}`) ?? []), d])
  const body = `<h1>¿A dónde os escapáis?</h1>
<p class="muted">${DESTINATIONS.length} guías para viajar con amigos: qué hacer, cuánto cuesta de verdad y un plan listo para mandar al grupo.</p>
<input class="search" type="search" placeholder="Busca ciudad o país" aria-label="Buscar destino" oninput="var q=this.value.toLowerCase();document.querySelectorAll('[data-q]').forEach(function(e){e.style.display=e.dataset.q.indexOf(q)<0?'none':''})">
<h2>Ideas para empezar</h2><div class="chips">${all.map((l) => `<a class="chip" href="${base}${l.path}">${esc(l.short)}</a>`).join('')}</div>
<h2>Buenas para ${MONTHS[new Date().getMonth()]}</h2>${month.items.slice(0, 5).map((d) => destRow(base, d)).join('')}
<p><a href="${base}${month.path}">Ver las ${month.items.length} →</a></p>
<h2>Todos los destinos</h2>
${[...byCountry].sort(([a], [b]) => a.slice(5).localeCompare(b.slice(5), 'es')).map(([country, ds]) => `<div data-q="${esc(`${country} ${ds.map((d) => d.city).join(' ')}`.toLowerCase())}"><h3 style="margin:18px 0 6px">${esc(country)}</h3><div class="chips">${ds.map((d) => `<a class="chip" href="${base}${guidePath(d)}">${esc(d.city)}</a>`).join('')}</div></div>`).join('')}
<div class="cta"><div><span class="small"><b>¿Ya sabéis a dónde?</b><br><span class="muted">Plan y grupo en 1 minuto</span></span><a class="btn" href="${base}">Planificar un viaje</a></div></div>`
  return { path: 'guias/', html: shell({ base, site, path: 'guias/', title: 'Guías para viajar con amigos: destinos, precios y planes | VibeNest', description: `${DESTINATIONS.length} destinos con lo que cuesta de verdad ir con amigos, los mejores planes y un plan de fin de semana.`, body }) }
}

/** Privacidad: qué datos guarda VibeNest, dónde y cómo borrarlos. Enlazada desde el pie de las guías y desde la app. */
function privacyPage(base: string, site: string): Page {
  const body = `<nav class="crumbs"><a href="${base}">VibeNest</a> › Privacidad</nav>
<h1>Privacidad</h1>
<p>VibeNest se puede usar sin registrarse. Esto es todo lo que guarda y para qué.</p>
<h2>Sin cuenta</h2>
<ul>
<li><b>En tu dispositivo</b> (almacenamiento local del navegador): tu apodo, color y avatar, los viajes que has abierto, tus preferencias (tema e idioma) y una copia de los viajes para usarlos sin conexión. No usamos cookies de seguimiento ni publicidad.</li>
<li><b>En el viaje</b>: lo que el grupo apunta (destino, fechas, planes, votos, gastos, maleta, decoración y fotos del álbum) se guarda en nuestro servidor (Supabase) asociado al código del viaje. Lo puede ver y cambiar <b>cualquiera que tenga el enlace o el código</b>, así que compártelo solo con tu grupo.</li>
<li><b>Fotos y vídeos del álbum</b>: se guardan en un almacenamiento público; quien tenga la dirección de una foto puede verla.</li>
<li><b>Presupuesto secreto</b>: tu cifra se guarda en el servidor junto a una clave que solo tiene tu dispositivo. Nadie del grupo la ve: solo se muestra el límite común cuando han respondido al menos dos personas.</li>
</ul>
<h2>Con cuenta (opcional)</h2>
<p>Si entras con tu correo, guardamos el correo (para enviarte el enlace de acceso), tu perfil, los países que marcas en «Mi mundo» y la lista de tus viajes, para que los tengas en cualquier dispositivo. Solo tú puedes leerlos.</p>
<h2>Servicios externos</h2>
<p>Para darte información práctica se consultan, sin datos personales: Open-Meteo (tiempo), ExchangeRate-API (cambio de moneda), Wikimedia Commons (fotos de destinos) y Google Fonts (tipografías de las guías). Al compartir por WhatsApp se abre WhatsApp con el mensaje; VibeNest no ve tus conversaciones.</p>
<h2>Borrar tus datos</h2>
<ul>
<li>Quitar un viaje de tus viajes: Ajustes del viaje → «Quitar de mis viajes».</li>
<li>Una foto del álbum: ábrela y pulsa borrar (las que subiste tú).</li>
<li>Todo lo de tu dispositivo: borra los datos del sitio en tu navegador.</li>
<li>Tu cuenta o un viaje entero: pídelo en <a href="https://github.com/campayoo/VibeNest/issues">github.com/campayoo/VibeNest/issues</a> y lo borramos.</li>
</ul>
<p class="muted small">Última actualización: diciembre de 2026.</p>`
  return { path: 'privacidad/', html: shell({ base, site, path: 'privacidad/', title: 'Privacidad | VibeNest', description: 'Qué datos guarda VibeNest, dónde y cómo borrarlos.', body }) }
}

/** Todas las páginas y el sitemap (se envía a Google Search Console; robots.txt solo vale en la raíz del dominio). `base` es la ruta de la app («/VibeNest/»); `site`, la URL pública completa. */
export function buildSite(base: string, site: string): Page[] {
  const all = lists()
  const pages = [indexPage(base, site, all), ...DESTINATIONS.map((d) => guidePage(base, site, d)), ...all.map((l) => listPage(base, site, l, all)), privacyPage(base, site)]
  const today = new Date().toISOString().slice(0, 10)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[{ path: '' }, ...pages].map((p) => `<url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`
  return [...pages, { path: 'sitemap.xml', html: sitemap }]
}
