/**
 * Pinta en la escena los muebles de una distribución.
 * Los objetos con acción (maleta, hucha, pizarra, mapa, camas) se pueden tocar:
 * tienen un halo en el suelo que late, se elevan al pasar el ratón y abren su parte del viaje.
 */
import { memo, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import type { Item } from '../lib/layout'
import { PIECES } from './furniture/catalog'
import { ACTION_OF, SPECS, type RoomAction } from './furniture/specs'

export interface FurnitureEvents {
  /** Al tocar un objeto con acción. */
  onAction?: (action: RoomAction) => void
  /** Al pasar por encima (o salir: null), para mostrar su nombre. */
  onHover?: (action: RoomAction | null) => void
}

/** Más de esto (px) entre pulsar y soltar = el usuario estaba girando la cámara, no tocando. */
const DRAG_TOLERANCE = 6

/** Halo en el suelo bajo los objetos interactivos: late suave y se ilumina al pasar por encima. */
function Halo({ radius, active }: { radius: number; active: boolean }) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    const m = ref.current?.material as MeshBasicMaterial | undefined
    if (m) m.opacity = active ? 0.75 : 0.3 + 0.18 * Math.sin(clock.elapsedTime * 2.4)
  })
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={0.012}>
      <ringGeometry args={[radius * 0.82, radius, 48]} />
      <meshBasicMaterial color="#a78bfa" transparent depthWrite={false} />
    </mesh>
  )
}

const Placed = memo(function Placed({ item, onAction, onHover }: { item: Item } & FurnitureEvents) {
  const Piece = PIECES[item.type]
  const action = onAction ? ACTION_OF[item.type] : undefined
  const [hover, setHover] = useState(false)
  const lift = useRef<Group>(null)

  // Elevación suave al pasar por encima.
  useFrame(() => {
    if (!lift.current) return
    const target = hover && item.type !== 'wallmap' ? 0.06 : 0
    lift.current.position.y += (target - lift.current.position.y) * 0.2
  })

  const piece = (
    <group position={[item.x, 0, item.z]} rotation={[0, (-item.rot * Math.PI) / 2, 0]}>
      <group ref={lift}>
        <Piece color={item.color} />
      </group>
      {action && item.type !== 'wallmap' && <Halo radius={Math.max(...SPECS[item.type].size) * 0.62} active={hover} />}
    </group>
  )
  if (!action) return piece

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(true)
    onHover?.(action)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    setHover(false)
    onHover?.(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta <= DRAG_TOLERANCE) onAction?.(action)
  }
  return <group onPointerOver={over} onPointerOut={out} onClick={click}>{piece}</group>
})

export default function Furniture({ layout, ...events }: { layout: Item[] } & FurnitureEvents) {
  return (
    <>
      {layout.map((item) => (
        <Placed key={item.id} item={item} {...events} />
      ))}
    </>
  )
}
