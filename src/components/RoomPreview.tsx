import { useMemo } from 'react'
import { defaultLayout, ROOM_D, ROOM_W, type Item } from '../lib/layout'
import Furniture from '../three/Furniture'
import RoomShell from '../three/RoomShell'
import Stage from '../three/Stage'

/**
 * Escena 3D de la habitación (cargada en un chunk aparte por ScenePanel).
 * Sin `layout` muestra la distribución de ejemplo girando (landing).
 */
export default function RoomPreview({ layout, interactive = false }: { layout?: Item[]; interactive?: boolean }) {
  const demo = useMemo(() => defaultLayout(), [])
  return (
    <Stage fit={Math.max(ROOM_W, ROOM_D) + 0.4} autoRotate={!interactive}>
      <RoomShell width={ROOM_W} depth={ROOM_D} showGrid={interactive} />
      <Furniture layout={layout ?? demo} />
    </Stage>
  )
}
