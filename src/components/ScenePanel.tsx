import { lazy } from 'react'
import Panel3D from './Panel3D'
import type { RoomPreviewProps } from './RoomPreview'

const RoomPreview = lazy(() => import('./RoomPreview'))

/** Habitación 3D del viaje dentro de su tarjeta, cargada de forma diferida. */
export default function ScenePanel({ className, ...scene }: RoomPreviewProps & { className?: string }) {
  return (
    <Panel3D className={className}>
      <RoomPreview {...scene} />
    </Panel3D>
  )
}
