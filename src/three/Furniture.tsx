/** Pinta en la escena los muebles de una distribución. */
import { memo } from 'react'
import type { Item } from '../lib/layout'
import { PIECES } from './furniture/catalog'

const Placed = memo(function Placed({ item }: { item: Item }) {
  const Piece = PIECES[item.type]
  return (
    <group position={[item.x, 0, item.z]} rotation={[0, (-item.rot * Math.PI) / 2, 0]}>
      <Piece color={item.color} />
    </group>
  )
})

export default function Furniture({ layout }: { layout: Item[] }) {
  return (
    <>
      {layout.map((item) => (
        <Placed key={item.id} item={item} />
      ))}
    </>
  )
}
