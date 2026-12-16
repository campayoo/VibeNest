/**
 * Genera public/data/cities.json: las ciudades más pobladas de cada país (nombre + coordenadas)
 * para elegir dónde estuviste en «Mi mundo». Datos de GeoNames (CC BY 4.0) vía el paquete all-the-cities.
 * Va en public/ y se pide solo al abrir el selector de ciudades: no pesa en la carga de la app.
 * Formato: { "ES": [["Madrid", 40.42, -3.7], …], … } ordenado por población.
 * Uso: node scripts/gen-cities.mjs
 */
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const cities = require('all-the-cities')

/** Hasta 60 ciudades por país; las de menos de 15 000 habitantes solo si el país no tiene 5 más grandes. */
const MAX = 60
const MIN_POP = 15000
const MIN_PER_COUNTRY = 5

const byCountry = new Map()
for (const c of cities) {
  if (!c.country || !c.featureCode.startsWith('PPL')) continue
  const list = byCountry.get(c.country) ?? []
  list.push(c)
  byCountry.set(c.country, list)
}

const round = (n) => Math.round(n * 100) / 100
const out = {}
for (const [code, list] of [...byCountry].sort()) {
  list.sort((a, b) => b.population - a.population)
  const seen = new Set()
  const picked = []
  for (const c of list) {
    if (picked.length >= MAX) break
    if (c.population < MIN_POP && picked.length >= MIN_PER_COUNTRY) break
    if (seen.has(c.name)) continue // mismo nombre repetido (barrios homónimos): solo el más poblado
    seen.add(c.name)
    const [lon, lat] = c.loc.coordinates
    picked.push([c.name, round(lat), round(lon)])
  }
  out[code] = picked
}

mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true })
writeFileSync(new URL('../public/data/cities.json', import.meta.url), JSON.stringify(out))
console.log(Object.keys(out).length, 'países,', Object.values(out).reduce((a, l) => a + l.length, 0), 'ciudades')
