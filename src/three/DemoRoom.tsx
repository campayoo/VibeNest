/** Habitación de muestra amueblada (landing y sala hasta que llegue el editor). */
import type { ComponentType } from 'react'
import { Bed, Desk, FloorLamp, Plant, Rug, Suitcase, type PieceProps } from './furniture/pieces'

const LAYOUT: Array<{ Piece: ComponentType<PieceProps>; pos: [number, number, number]; rotY?: number }> = [
  { Piece: Rug, pos: [0.4, 0, 0.6] },
  { Piece: Bed, pos: [-1.6, 0, -1.8] },
  { Piece: Desk, pos: [1.4, 0, -2.6] },
  { Piece: Plant, pos: [2.5, 0, 2.4] },
  { Piece: Suitcase, pos: [1.6, 0, 1.0], rotY: -0.5 },
  { Piece: FloorLamp, pos: [-2.6, 0, 0.4] },
]

export default function DemoRoom() {
  return (
    <>
      {LAYOUT.map(({ Piece, pos, rotY = 0 }, i) => (
        <group key={i} position={pos} rotation={[0, rotY, 0]}>
          <Piece />
        </group>
      ))}
    </>
  )
}
