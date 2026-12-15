/**
 * Datos prácticos por país (ISO alfa-2): moneda (ISO 4217) y tipos de enchufe.
 * Cubre los países de la lista de destinos; para otros no se muestra esa tarjeta.
 */
export const COUNTRY_INFO: Record<string, readonly [currency: string, plugs: string]> = {
  ES: ['EUR', 'C/F'], PT: ['EUR', 'C/F'], IT: ['EUR', 'C/F/L'], FR: ['EUR', 'C/E'], NL: ['EUR', 'C/F'], BE: ['EUR', 'C/E'],
  DE: ['EUR', 'C/F'], CZ: ['CZK', 'C/E'], AT: ['EUR', 'C/F'], HU: ['HUF', 'C/F'], PL: ['PLN', 'C/E'], LV: ['EUR', 'C/F'],
  BG: ['BGN', 'C/F'], GB: ['GBP', 'G'], IE: ['EUR', 'G'], DK: ['DKK', 'C/E/F/K'], SE: ['SEK', 'C/F'], IS: ['ISK', 'C/F'],
  CH: ['CHF', 'C/J'], GR: ['EUR', 'C/F'], HR: ['EUR', 'C/F'], MT: ['EUR', 'G'], TR: ['TRY', 'C/F'], AD: ['EUR', 'C/F'],
  MA: ['MAD', 'C/E'], EG: ['EGP', 'C/F'], US: ['USD', 'A/B'], MX: ['MXN', 'A/B'], DO: ['DOP', 'A/B'], AR: ['ARS', 'C/I'],
  BR: ['BRL', 'C/N'], PE: ['PEN', 'A/C'], JP: ['JPY', 'A/B'], KR: ['KRW', 'C/F'], TH: ['THB', 'A/B/C/O'], VN: ['VND', 'A/C'],
  ID: ['IDR', 'C/F'], AE: ['AED', 'G'], ZA: ['ZAR', 'M/N'], AL: ['ALL', 'C/F'], ME: ['EUR', 'C/F'], SI: ['EUR', 'C/F'],
  EE: ['EUR', 'C/F'], NO: ['NOK', 'C/F'], FI: ['EUR', 'C/F'], JO: ['JOD', 'C/D/F/G/J'], CU: ['CUP', 'A/B/C'], CO: ['COP', 'A/B'],
  CR: ['CRC', 'A/B'], AU: ['AUD', 'I'],
}

/** España usa C/F: hace falta adaptador si el destino no admite ninguno de los dos. */
export const needsAdapter = (plugs: string) => !plugs.split('/').some((p) => p === 'C' || p === 'F')

/** Código ISO a partir de la bandera emoji (🇵🇹 → PT). */
export const isoFromFlag = (flag: string) => {
  const cps = [...flag].map((c) => c.codePointAt(0)! - 0x1f1a5)
  return cps.length === 2 && cps.every((c) => c >= 65 && c <= 90) ? String.fromCharCode(...cps) : undefined
}
