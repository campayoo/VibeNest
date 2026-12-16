/**
 * La habitación de un viaje tal y como la ve el grupo: la generada a partir del viaje (estilo del país,
 * camas, maletas…) con la decoración del grupo encima, en el tipo de casa que pide el viaje. La usan la casa de inicio y el modo «Decorar».
 */
import { useMemo } from 'react'
import { applyDecor, decorTheme, type RoomDecor } from './decor'
import { reflectTrip } from './reflection'
import { formFor } from './houseForm'
import { styleFor, styleShell } from './roomStyle'
import type { Trip, TripMode } from './rooms'

export function useRoomScene(trip: Trip, mode: TripMode, decor?: RoomDecor) {
  const countryStyle = styleFor(trip.destination)
  const style = decor?.style ?? countryStyle
  const base = useMemo(() => reflectTrip(trip, mode, style), [trip, mode, style])
  const layout = useMemo(() => applyDecor(base, decor), [base, decor])
  const shell = decorTheme(styleShell(style, mode), decor)
  const tripForm = formFor(trip.destination, trip.kind, trip.interests, style)
  const form = decor?.form ?? tripForm
  return { countryStyle, style, layout, shell, tripForm, form }
}
