/**
 * Genera src/data/countries.ts (código ISO de 2 letras, código numérico de world-atlas y nombre ES/EN)
 * a partir de i18n-iso-countries, para no cargar esa librería entera en la app.
 * Uso: node scripts/gen-countries.mjs
 */
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const countries = require('i18n-iso-countries')
countries.registerLocale(require('i18n-iso-countries/langs/es.json'))
countries.registerLocale(require('i18n-iso-countries/langs/en.json'))

// Solo los países que existen en el mapa (world-atlas 1:110m) para poder pintarlos en el globo.
const atlas = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-110m.json', import.meta.url), 'utf8'))
const ids = new Set(atlas.objects.countries.geometries.map((g) => g.id).filter(Boolean))
const rows = Object.entries(countries.getNumericCodes())
  .filter(([num]) => ids.has(num))
  .map(([num, a2]) => [a2, num, countries.getName(a2, 'es', { select: 'alias' }) ?? countries.getName(a2, 'es'), countries.getName(a2, 'en', { select: 'alias' }) ?? countries.getName(a2, 'en')])
  .sort((a, b) => a[2].localeCompare(b[2], 'es'))

writeFileSync(new URL('../src/data/countries.ts', import.meta.url), `/** Países del mapa: [ISO alfa-2, ISO numérico (id en world-atlas), nombre ES, nombre EN]. Generado por scripts/gen-countries.mjs. */
export type CountryRow = readonly [code: string, numeric: string, es: string, en: string]
export const COUNTRIES: readonly CountryRow[] = [
${rows.map((r) => '  ' + JSON.stringify(r) + ',').join('\n')}
]

/** Bandera emoji a partir del código ISO (dos «letras regionales»). */
export const flagOf = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)))
`)
console.log(rows.length, 'países')
