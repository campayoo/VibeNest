/**
 * Globo de «Mi mundo»: el planeta con tus países visitados iluminados.
 * Gira solo despacio y se puede mover con el dedo o el ratón.
 */
import { useMemo } from 'react'
import { OrbitControls } from '@react-three/drei'
import { Planet } from './Globe'
import { toVec3 } from './geo3d'
import { visitedTexture } from './visitedTexture'
import ViewCanvas from '../ViewCanvas'

export interface WorldGlobeProps {
  /** Ids numéricos ISO de los países visitados. */
  ids: readonly string[]
  /** Color de resaltado (acento del tema). */
  color: string
}

/** Vista inicial sobre Europa y el Atlántico, donde vive la mayoría de usuarios. */
const START = toVec3({ lat: 32, lon: -8 }).multiplyScalar(3.3).toArray()

export default function WorldGlobe({ ids, color }: WorldGlobeProps) {
  const map = useMemo(() => visitedTexture(ids, color), [ids, color])
  return (
    <ViewCanvas dpr={[1, 2]} camera={{ fov: 38, near: 0.1, far: 20, position: START }} gl={{ antialias: true }}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[3, 2, 4]} intensity={1.5} />
      <Planet map={map} />
      <OrbitControls makeDefault autoRotate autoRotateSpeed={0.35} enablePan={false} minDistance={1.6} maxDistance={4.2} rotateSpeed={0.5} zoomSpeed={0.6} />
    </ViewCanvas>
  )
}
