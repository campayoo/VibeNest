/**
 * Genera src/data/countries.ts (código ISO de 2 letras, código numérico de world-atlas y nombre ES/EN)
 * a partir de i18n-iso-countries, para no cargar esa librería entera en la app.
 * Uso: node scripts/gen-countries.mjs
 */
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const countries = require('i18n-iso-countries')
countries.registerLocale(require('i18n-iso-countries/langs/es.json'))
countries.registerLocale(require('i18n-iso-countries/langs/en.json'))

// Todos los países ISO (también los pequeños como Malta, Andorra o Singapur). Los que no salen
// en el mapa (world-atlas 1:110m) cuentan igual; solo no se pintan en el globo.
const rows = Object.entries(countries.getNumericCodes())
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
