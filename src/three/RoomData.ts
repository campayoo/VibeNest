/**
 * Datos del viaje que algunos muebles muestran dentro de la escena 3D
 * (por ahora, los planes escritos en la pizarra). Se provee dentro del Canvas.
 */
import { createContext, useContext } from 'react'

export interface RoomData {
  /** Título de la pizarra (ya traducido). */
  boardTitle: string
  /** Planes que se escriben en la pizarra, en orden. */
  board: string[]
  /** Texto cuando aún no hay planes. */
  boardEmpty: string
}

export const RoomDataContext = createContext<RoomData | null>(null)
export const useRoomData = () => useContext(RoomDataContext)
