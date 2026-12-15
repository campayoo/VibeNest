import DemoRoom from '../three/DemoRoom'
import RoomShell from '../three/RoomShell'
import Stage from '../three/Stage'

/** Escena 3D de la habitación (cargada en un chunk aparte por ScenePanel). */
export default function RoomPreview({ interactive = false }: { interactive?: boolean }) {
  return (
    <Stage fit={6.4} autoRotate={!interactive}>
      <RoomShell showGrid={interactive} />
      <DemoRoom />
    </Stage>
  )
}
