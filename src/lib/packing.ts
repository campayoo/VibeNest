/**
 * Lista de equipaje generada a partir del viaje (sin red): destino, intereses, duración y época.
 * Cada objeto tiene un id estable para poder marcarlo; los «compartidos» basta con que los lleve uno.
 */
import type { Suggestion } from '../ai/types'
import type { L10n } from '../data/destinations'
import { tripDays, type Trip } from './rooms'

export type PackCategory = 'docs' | 'clothes' | 'toiletries' | 'tech' | 'extras'
export const PACK_CATEGORIES: PackCategory[] = ['docs', 'clothes', 'toiletries', 'tech', 'extras']

export interface PackItem {
  id: string
  category: PackCategory
  label: L10n
  /** Cantidad sugerida (prendas por días). */
  qty?: number
  /** Basta con uno para todo el grupo. */
  shared?: boolean
}

type Rule = [id: string, category: PackCategory, es: string, en: string, opts?: { qty?: number; shared?: boolean }]

/** Datos que influyen en la lista. */
interface Context {
  days: number
  dest: Suggestion
  cold: boolean
}

/** Reglas: cada grupo se añade si su condición se cumple. */
const RULES: Array<[(c: Context) => boolean, (c: Context) => Rule[]]> = [
  [() => true, ({ days }) => [
    ['wallet', 'docs', 'Cartera y tarjeta sin comisiones', 'Wallet and a no-fee card'],
    ['boarding', 'docs', 'Tarjeta de embarque en el móvil', 'Boarding pass on your phone'],
    ['tshirts', 'clothes', 'Camisetas', 'T-shirts', { qty: Math.min(days, 7) }],
    ['underwear', 'clothes', 'Ropa interior y calcetines', 'Underwear and socks', { qty: Math.min(days + 1, 8) }],
    ['trousers', 'clothes', 'Pantalones', 'Trousers', { qty: Math.min(Math.ceil(days / 3), 3) }],
    ['sneakers', 'clothes', 'Zapatillas cómodas para andar', 'Comfortable walking shoes'],
    ['pyjamas', 'clothes', 'Pijama', 'Pyjamas'],
    ['toothbrush', 'toiletries', 'Cepillo y pasta de dientes', 'Toothbrush and toothpaste'],
    ['deodorant', 'toiletries', 'Desodorante', 'Deodorant'],
    ['liquids', 'toiletries', 'Neceser de líquidos (≤100 ml)', 'Liquids bag (≤100 ml)'],
    ['meds', 'toiletries', 'Medicinas personales', 'Personal medication'],
    ['firstaid', 'toiletries', 'Botiquín básico', 'Basic first-aid kit', { shared: true }],
    ['charger', 'tech', 'Cargador del móvil', 'Phone charger'],
    ['powerbank', 'tech', 'Batería externa', 'Power bank'],
    ['headphones', 'tech', 'Auriculares', 'Headphones'],
    ['speaker', 'tech', 'Altavoz portátil', 'Portable speaker', { shared: true }],
    ['bottle', 'extras', 'Botella reutilizable', 'Reusable bottle'],
    ['daypack', 'extras', 'Mochila pequeña para el día', 'Small day pack'],
    ['cards', 'extras', 'Baraja o juego de mesa', 'Card or board game', { shared: true }],
  ]],
  [({ dest }) => dest.region === 'world', () => [
    ['passport', 'docs', 'Pasaporte (vigencia > 6 meses)', 'Passport (valid > 6 months)'],
    ['insurance', 'docs', 'Seguro de viaje', 'Travel insurance'],
    ['visa', 'docs', 'Visado o permiso electrónico si hace falta', 'Visa or e-permit if required'],
    ['adapter', 'tech', 'Adaptador de enchufe', 'Plug adapter'],
  ]],
  [({ dest }) => dest.region !== 'world', ({ dest }) => [
    ['id', 'docs', 'DNI', 'ID card'],
    ...(dest.region === 'europe' ? [['ehic', 'docs', 'Tarjeta Sanitaria Europea', 'European Health Insurance Card'] as Rule] : []),
  ]],
  [({ dest }) => dest.tags.includes('beach'), () => [
    ['swimsuit', 'clothes', 'Bañador', 'Swimsuit', { qty: 2 }],
    ['flipflops', 'clothes', 'Chanclas', 'Flip-flops'],
    ['sunscreen', 'toiletries', 'Crema solar', 'Sunscreen', { shared: true }],
    ['towel', 'extras', 'Toalla de playa', 'Beach towel'],
    ['sunglasses', 'extras', 'Gafas de sol', 'Sunglasses'],
  ]],
  [({ dest }) => dest.tags.includes('snow'), () => [
    ['thermal', 'clothes', 'Ropa térmica', 'Thermal layers', { qty: 2 }],
    ['skijacket', 'clothes', 'Chaqueta y pantalón de nieve', 'Snow jacket and trousers'],
    ['gloves', 'clothes', 'Guantes, gorro y braga', 'Gloves, hat and neck warmer'],
    ['lipbalm', 'toiletries', 'Protector labial', 'Lip balm'],
  ]],
  [({ dest }) => dest.tags.includes('nature') || dest.tags.includes('adventure'), () => [
    ['boots', 'clothes', 'Calzado de montaña', 'Hiking shoes'],
    ['raincoat', 'clothes', 'Chubasquero', 'Rain jacket'],
    ['repellent', 'toiletries', 'Repelente de mosquitos', 'Insect repellent', { shared: true }],
  ]],
  [({ dest }) => dest.tags.includes('party'), () => [
    ['outfit', 'clothes', 'Ropa para salir', 'Going-out outfit', { qty: Math.min(2, 3) }],
    ['earplugs', 'toiletries', 'Tapones para dormir', 'Earplugs'],
  ]],
  [({ cold }) => cold, () => [
    ['coat', 'clothes', 'Abrigo', 'Warm coat'],
    ['jumper', 'clothes', 'Jersey o sudadera', 'Jumper or hoodie', { qty: 2 }],
  ]],
]

/** ¿Hace frío? Latitudes altas en sus meses de invierno (hemisferio norte o sur). */
function isCold(dest: Suggestion, start: string): boolean {
  if (dest.lat === undefined) return false
  const m = new Date(start).getMonth() + 1
  const winterNorth = [11, 12, 1, 2, 3].includes(m)
  return (dest.lat > 38 && winterNorth) || (dest.lat < -30 && !winterNorth) || dest.tags.includes('snow')
}

/** Genera la lista para el viaje. */
export function packingList(trip: Trip): PackItem[] {
  const dest = trip.destination
  if (!dest) return []
  const ctx: Context = { days: tripDays(trip), dest, cold: isCold(dest, trip.start) }
  const seen = new Set<string>()
  const items: PackItem[] = []
  for (const [when, rules] of RULES) {
    if (!when(ctx)) continue
    for (const [id, category, es, en, opts] of rules(ctx)) {
      if (seen.has(id)) continue
      seen.add(id)
      items.push({ id, category, label: { es, en }, ...opts })
    }
  }
  return items
}
