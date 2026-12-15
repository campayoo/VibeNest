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
  LT: ['EUR', 'C/F'], RO: ['RON', 'C/F'], RS: ['RSD', 'C/F'], BA: ['BAM', 'C/F'], MK: ['MKD', 'C/F'], SK: ['EUR', 'C/E'],
  LU: ['EUR', 'C/F'], CY: ['EUR', 'G'], GE: ['GEL', 'C/F'], CA: ['CAD', 'A/B'], NZ: ['NZD', 'I'], CL: ['CLP', 'C/L'],
  UY: ['UYU', 'C/F/L'], EC: ['USD', 'A/B'], BO: ['BOB', 'A/C'], PA: ['USD', 'A/B'], GT: ['GTQ', 'A/B'], IN: ['INR', 'C/D/M'],
  LK: ['LKR', 'D/G'], MV: ['MVR', 'C/D/G/J/K/L'], PH: ['PHP', 'A/B/C'], SG: ['SGD', 'G'], HK: ['HKD', 'G'], CN: ['CNY', 'A/C/I'],
  TW: ['TWD', 'A/B'], MY: ['MYR', 'G'], KH: ['KHR', 'A/C/G'], NP: ['NPR', 'C/D/M'], OM: ['OMR', 'C/G'], UZ: ['UZS', 'C/F'],
  TZ: ['TZS', 'D/G'], KE: ['KES', 'G'], TN: ['TND', 'C/E'], CV: ['CVE', 'C/F'],
  AM: ['AMD', 'C/F'], AZ: ['AZN', 'C/F'], MD: ['MDL', 'C/F'], FO: ['DKK', 'C/E/F/K'], GI: ['GBP', 'C/G'], XK: ['EUR', 'C/F'],
  QA: ['QAR', 'D/G'], LA: ['LAK', 'A/B/C/E/F'], MU: ['MUR', 'C/G'], SC: ['SCR', 'G'], NA: ['NAD', 'D/M'], MG: ['MGA', 'C/D/E/J/K'],
  SN: ['XOF', 'C/D/E/K'], PR: ['USD', 'A/B'], JM: ['JMD', 'A/B'], BS: ['BSD', 'A/B'], MN: ['MNT', 'C/E'], KG: ['KGS', 'C/F'],
  KZ: ['KZT', 'C/F'], FJ: ['FJD', 'I'], PF: ['XPF', 'C/E'], HN: ['HNL', 'A/B'], BZ: ['BZD', 'A/B/G'], NI: ['NIO', 'A/B'],
}

/** España usa C/F: hace falta adaptador si el destino no admite ninguno de los dos. */
export const needsAdapter = (plugs: string) => !plugs.split('/').some((p) => p === 'C' || p === 'F')

/** Código ISO a partir de la bandera emoji (🇵🇹 → PT). */
export const isoFromFlag = (flag: string) => {
  const cps = [...flag].map((c) => c.codePointAt(0)! - 0x1f1a5)
  return cps.length === 2 && cps.every((c) => c >= 65 && c <= 90) ? String.fromCharCode(...cps) : undefined
}
