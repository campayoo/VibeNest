/**
 * Datos del viaje que algunos muebles muestran dentro de la escena 3D
 * (planes de la pizarra, ciudad del póster, colores de los banderines). Se provee dentro del Canvas.
 */
import { createContext, useContext } from 'react'

export interface RoomData {
  /** Título de la pizarra (ya traducido). */
  boardTitle: string
  /** Planes que se escriben en la pizarra, en orden (sin ellos, la pizarra va decorada). */
  board?: string[]
  /** Texto cuando aún no hay planes. */
  boardEmpty: string
  /** Ciudad del póster de la pared. */
  city?: string
  /** Colores de la bandera para los banderines. */
  pennants?: string[]
}

export const RoomDataContext = createContext<RoomData | null>(null)
export const useRoomData = () => useContext(RoomDataContext)
