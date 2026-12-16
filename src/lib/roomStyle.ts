/**
 * Estilo de la habitación según el país del destino: cada viaje tiene una casa distinta
 * (tatami y farol de papel en Japón, zellige y pufs en Marruecos, madera clara en los nórdicos…).
 * Un estilo da la carcasa (suelo, paredes, molduras), los colores por defecto de los textiles
 * y unos detalles típicos. El grupo puede elegir otro estilo desde «Decorar».
 */
import { isoFromFlag } from '../data/countryInfo'
import type { FurnitureType } from '../three/furniture/specs'
import { THEMES, type RoomTheme } from '../three/theme'
import type { Interest } from '../data/destinations'
import type { TripMode } from './rooms'
import { flagTheme } from './theme'

export type RoomStyleId =
  | 'classic' | 'nordic' | 'mediterranean' | 'japanese' | 'moroccan' | 'tropical' | 'alpine' | 'british' | 'parisian' | 'loft'

/** Detalle típico: tipo y posiciones preferidas [x, z, giro]; se usa la primera que esté libre. */
type Extra = [FurnitureType, Array<[number, number, number?]>]

interface RoomStyle {
  /** Emoji que lo resume en la interfaz. */
  icon: string
  /** Carcasa; sin ella, la del modo de alojamiento. */
  shell?: RoomTheme
  /** Color por defecto de textiles y muebles (edredones, alfombra, sofá…). */
  palette?: Partial<Record<FurnitureType, string>>
  extras: Extra[]
}

/**
 * Huecos que deja libres la distribución por zonas (reflection.ts): el lado derecho y las esquinas
 * de delante, una pieza apoyada en un lateral y la alfombra de la zona de estar.
 */
const FRONT_RIGHT: Array<[number, number]> = [[2.75, 0.25], [2.75, 1.25], [-0.25, 2.75], [2.75, 2.25]]
const LEFT_WALL: Array<[number, number, number]> = [[-2.75, 2.75, 3], [2.75, 0.75, 1], [2.75, 1.75, 1]]
const ON_RUG: Array<[number, number]> = [[0.75, 1.25], [0.25, 1.75], [1.25, 1.75]]

const BEDS = (c: string) => ({ bed: c, single: c, bunk: c })

export const ROOM_STYLES: Record<RoomStyleId, RoomStyle> = {
  classic: { icon: '🏠', extras: [] },
  nordic: {
    icon: '🌲',
    shell: { floor: '#e3cfae', wall: '#f5f2ed', accentWall: '#cdd6d8', trim: '#ffffff' },
    palette: { ...BEDS('#a9b9c6'), rug: '#ebe5da', sofa: '#b9c2c4', beanbag: '#d8cfc0', pouf: '#cfc6b8' },
    extras: [['lantern', FRONT_RIGHT], ['pouf', ON_RUG], ['plant', LEFT_WALL]],
  },
  mediterranean: {
    icon: '🫒',
    shell: { floor: '#c98258', wall: '#f8f4ec', accentWall: '#4f86bd', trim: '#2f5f8f', floorKind: 'tiles' },
    palette: { ...BEDS('#3f7cb5'), rug: '#eadcc0', sofa: '#f2ece0', pouf: '#e7d3a8', plant: '#5f7f3f' },
    extras: [['plant', FRONT_RIGHT], ['pouf', ON_RUG], ['lantern', LEFT_WALL]],
  },
  japanese: {
    icon: '🏮',
    shell: { floor: '#cdbf8c', wall: '#f1ead9', accentWall: '#8a5a3c', trim: '#5a3b28', floorKind: 'tatami' },
    palette: { ...BEDS('#e8e2d4'), rug: '#b8ad85', pouf: '#3f4f6b', lantern: '#3b2a1e', plant: '#4c7a46' },
    extras: [['lowtable', ON_RUG], ['pouf', ON_RUG], ['lantern', FRONT_RIGHT]],
  },
  moroccan: {
    icon: '🕌',
    shell: { floor: '#b8664a', wall: '#ecd0ab', accentWall: '#1f6f78', trim: '#c9a86a', floorKind: 'tiles' },
    palette: { ...BEDS('#b3412f'), rug: '#9e2b25', sofa: '#1f6f78', pouf: '#a0612f', lantern: '#c9a86a' },
    extras: [['lantern', FRONT_RIGHT], ['lantern', LEFT_WALL], ['pouf', ON_RUG], ['lowtable', ON_RUG]],
  },
  tropical: {
    icon: '🌴',
    shell: { floor: '#dcc092', wall: '#f7f1e3', accentWall: '#86bfac', trim: '#a6794d' },
    palette: { ...BEDS('#f2a65a'), rug: '#ead7b2', beanbag: '#f06f5a', sofa: '#86bfac', plant: '#3f8f4a' },
    extras: [['surfboard', LEFT_WALL], ['plant', FRONT_RIGHT], ['beanbag', ON_RUG]],
  },
  alpine: {
    icon: '🏔️',
    shell: { floor: '#8a5a3a', wall: '#d9b88f', accentWall: '#a8754c', trim: '#6b4226' },
    palette: { ...BEDS('#b33a3a'), rug: '#efe7da', sofa: '#7a2e2e', pouf: '#efe7da' },
    extras: [['skis', LEFT_WALL], ['lantern', FRONT_RIGHT], ['pouf', ON_RUG]],
  },
  british: {
    icon: '☕',
    shell: { floor: '#7a5338', wall: '#e9e1d0', accentWall: '#2f4a3e', trim: '#f4efe4' },
    palette: { ...BEDS('#8b2e3a'), rug: '#7b2d35', sofa: '#3d5a4c', shelf: '#5a3b28' },
    extras: [['shelf', LEFT_WALL], ['chair', FRONT_RIGHT]],
  },
  parisian: {
    icon: '🥐',
    shell: { floor: '#a77a52', wall: '#f3eee6', accentWall: '#cbbba8', trim: '#ffffff' },
    palette: { ...BEDS('#d8c3a5'), rug: '#b98b6e', sofa: '#6d7f8f', chair: '#2b2b30' },
    extras: [['shelf', LEFT_WALL], ['plant', FRONT_RIGHT], ['chair', ON_RUG]],
  },
  loft: {
    icon: '🏙️',
    shell: { floor: '#9a978f', wall: '#efece6', accentWall: '#a4553f', trim: '#2b2b2b', floorKind: 'concrete' },
    palette: { ...BEDS('#56657a'), rug: '#3d4654', sofa: '#a4553f', beanbag: '#3d4654', lamp: '#2b2b2b' },
    extras: [['beanbag', ON_RUG], ['shelf', LEFT_WALL], ['plant', FRONT_RIGHT]],
  },
}

export const STYLE_IDS = Object.keys(ROOM_STYLES) as RoomStyleId[]

/** País (ISO) → estilo. Los que no aparecen usan el de su etiqueta o el clásico. */
const BY_COUNTRY: Record<string, RoomStyleId> = Object.fromEntries(
  ([
    ['nordic', 'SE NO DK FI IS EE LV LT FO'],
    ['mediterranean', 'ES PT IT GR HR MT CY ME AL SI GI'],
    ['japanese', 'JP KR TW CN HK'],
    ['moroccan', 'MA TN EG AE TR JO OM UZ GE AM AZ QA SN'],
    ['tropical', 'TH ID MX BR CU DO PH VN CR CO PA GT MV LK MY KH SG IN TZ KE CV EC ZA LA MU SC MG PR JM BS FJ PF HN BZ NI'],
    ['alpine', 'AT CH AD NP KG KZ'],
    ['british', 'GB IE'],
    ['parisian', 'FR BE NL LU DE CZ HU PL SK RO BG RS BA MK MD XK'],
    ['loft', 'US CA AU NZ AR CL UY PE BO NA MN'],
  ] as const).flatMap(([style, isos]) => isos.split(' ').map((iso) => [iso, style])),
)

/** Estilo que corresponde a un destino: la nieve manda (casa de montaña), luego el país y la playa. */
export function styleFor(dest?: { flag?: string; tags?: Interest[] }): RoomStyleId {
  if (!dest) return 'classic'
  if (dest.tags?.includes('snow')) return 'alpine'
  const iso = dest.flag ? isoFromFlag(dest.flag) : undefined
  return (iso && BY_COUNTRY[iso]) || (dest.tags?.includes('beach') ? 'tropical' : 'classic')
}

/** Carcasa del estilo (la clásica sigue el modo de alojamiento). */
export const styleShell = (style: RoomStyleId, mode: TripMode): RoomTheme => ROOM_STYLES[style].shell ?? THEMES[mode]

/** Colores de los banderines: los de la bandera con blanco intercalado. */
export function pennants(flag?: string): string[] | undefined {
  const pair = flagTheme(flag)
  return pair && [pair.accent, '#ffffff', pair.alt]
}
