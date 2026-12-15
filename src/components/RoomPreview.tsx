import { useMemo } from 'react'
import { ROOM_D, ROOM_W } from '../lib/layout'
import { reflectTrip } from '../lib/reflection'
import type { TripMode } from '../lib/rooms'
import Furniture from '../three/Furniture'
import RoomShell from '../three/RoomShell'
import Stage from '../three/Stage'
import { THEMES } from '../three/theme'

export interface RoomPreviewProps {
  mode?: TripMode
  travelers?: number
  /** En la sala se puede girar/zoom; en la landing gira sola. */
  interactive?: boolean
}

/** Habitación 3D generada a partir del viaje (cargada en un chunk aparte por ScenePanel). */
export default function RoomPreview({ mode = 'mid', travelers = 4, interactive = false }: RoomPreviewProps) {
  const layout = useMemo(() => reflectTrip({ travelers }, mode), [travelers, mode])
  return (
    <Stage fit={Math.max(ROOM_W, ROOM_D) + 0.4} autoRotate={!interactive}>
      <RoomShell width={ROOM_W} depth={ROOM_D} theme={THEMES[mode]} />
      <Furniture layout={layout} />
    </Stage>
  )
}
