/**
 * Genera src/data/photos.ts: foto (Wikipedia/Wikimedia Commons) de cada destino curado.
 * Se ejecuta a mano al añadir destinos: `node scripts/fetch-photos.mjs` (con proxy: NODE_USE_ENV_PROXY=1).
 * Así la app no pregunta a Wikipedia por los destinos de la lista: más rápido y sin límites de peticiones.
 * Usa la API «action» con pageimages, que admite hasta 50 títulos por petición.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/data/destinations.ts', import.meta.url), 'utf8')
/** Artículos con mejor foto que el nombre del destino (la del país sería su bandera o un mapa). */
const TITLE_FOR = {
  reykjavik: 'Reikiavik', petra: 'Petra', costarica: 'Volcán Arenal', athens: 'Acrópolis de Atenas', cappadocia: 'Göreme',
  phuket: 'Islas Phi Phi', sanfrancisco: 'Puente Golden Gate', albania: 'Ksamil', azores: 'Sete Cidades', cologne: 'Catedral de Colonia',
  lapland: 'Rovaniemi', tromso: 'Tromsø', madeira: 'Funchal', asturias: 'Lagos de Covadonga', puglia: 'Polignano a Mare',
  faroe: 'Gásadalur', madagascar: 'Avenida de los Baobabs', namibia: 'Sossusvlei', seychelles: 'La Digue', bahamas: 'Exuma',
  jamaica: 'Negril', mauritius: 'Le Morne Brabant', kyrgyzstan: 'Lago Song-Kul', belize: 'Gran Agujero Azul', puertorico: 'Viejo San Juan',
  senegal: 'Isla de Gorée', mongolia: 'Desierto de Gobi', fiji: 'Islas Yasawa', prishtina: 'Prizren', nicaragua: 'Granada (Nicaragua)',
  galway: 'Acantilados de Moher', dolomites: 'Tre Cime di Lavaredo', zagreb: 'Parque nacional de los Lagos de Plitvice', banff: 'Lago Moraine',
}
const rows = [...src.matchAll(/^ {2}\['([a-z-]+)', '([^']+)'/gm)]
  .map(([, id, city]) => ({ id, title: TITLE_FOR[id] ?? city.split(/ y | e | and |\(|\/|,/)[0].trim() }))
/** Banderas, mapas y escudos no sirven como foto de portada. */
const isPhoto = (url) => !/flag_of|location_map|_map|locator|coat_of_arms|escudo|\.svg/i.test(url)
const UA = { 'User-Agent': 'VibeNest/1.0 (https://github.com/campayoo/VibeNest)' }

/** Devuelve { título pedido → url } para un idioma. */
async function batch(lang, titles) {
  const found = {}
  for (let i = 0; i < titles.length; i += 50) {
    const chunk = titles.slice(i, i + 50)
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&pithumbsize=960&titles=${encodeURIComponent(chunk.join('|'))}`
    const data = await (await fetch(url, { headers: UA })).json()
    // Deshacer normalizaciones y redirecciones para volver al título pedido.
    const back = {}
    for (const { from, to } of [...(data.query.normalized ?? []), ...(data.query.redirects ?? [])]) back[to] = back[from] ?? from
    for (const page of Object.values(data.query.pages)) {
      if (page.thumbnail && isPhoto(page.thumbnail.source)) found[back[page.title] ?? page.title] = page.thumbnail.source
    }
  }
  return found
}

const titles = [...new Set(rows.map((r) => r.title))]
let es, en
try {
  es = await batch('es', titles)
  en = await batch('en', titles.filter((t) => !es[t]))
} catch (err) {
  // Sin red o con límite de peticiones: se deja el archivo como estaba (la app buscará las fotos en el navegador).
  console.warn('fetch-photos: no se pudieron obtener las fotos:', err.message)
  process.exit(0)
}
const lines = rows.map(({ id, title }) => [id, es[title] ?? en[title]]).filter(([, u]) => u)
console.log(`${lines.length}/${rows.length} con foto; sin foto:`, rows.filter((r) => !es[r.title] && !en[r.title]).map((r) => r.id).join(', '))
writeFileSync(new URL('../src/data/photos.ts', import.meta.url),
  `/** Foto de cada destino curado (Wikimedia Commons). Generado por scripts/fetch-photos.mjs: no editar a mano. */\nexport const DEST_PHOTOS: Record<string, string> = {\n${lines.map(([id, u]) => `  ${JSON.stringify(id)}: ${JSON.stringify(u)},`).join('\n')}\n}\n`)
