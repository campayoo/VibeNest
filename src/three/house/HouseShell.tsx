/**
 * Carcasa de la casa del viaje: elige el tipo (forms.tsx) y le pasa la paleta del estilo del país.
 * Sustituye a la antigua RoomShell (que hoy es el tipo «piso»).
 */
import type { HouseFormId } from '../../lib/houseForm'
import type { RoomStyleId } from '../../lib/roomStyle'
import { DEFAULT_THEME, type RoomTheme } from '../theme'
import { BeachHouse, Cabin, CityRooftop, CountryHouse, FlatHouse, JungleBungalow, Riad } from './forms'

const FORMS = { flat: FlatHouse, beach: BeachHouse, cabin: Cabin, city: CityRooftop, country: CountryHouse, riad: Riad, jungle: JungleBungalow } satisfies Record<HouseFormId, unknown>

/** Cuánto más grande hay que encuadrar cada tipo (m), por el terreno y lo que asoma alrededor. */
export const FORM_MARGIN: Record<HouseFormId, number> = { flat: 0, beach: 1.3, cabin: 1.4, city: 1.4, country: 1.3, riad: 1.3, jungle: 1.4 }

/** Altura a la que mira la cámara en cada tipo (tejados, chimenea y edificios suben; los pilotes bajan). */
export const FORM_LOOK_Y: Record<HouseFormId, number> = { flat: 0, beach: 0.2, cabin: 0.7, city: 0.6, country: 0.3, riad: 0.2, jungle: 0.3 }

export default function HouseShell({ form = 'flat', theme = DEFAULT_THEME, style }: { form?: HouseFormId; theme?: RoomTheme; style?: RoomStyleId }) {
  const Form = FORMS[form]
  return <Form theme={theme} style={style} />
}
