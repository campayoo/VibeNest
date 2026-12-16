/**
 * Pinta en la escena los muebles de una distribución.
 * - Modo normal: los objetos con acción (maleta, hucha, pizarra, mapa, camas) se pueden tocar;
 *   tienen un halo en el suelo que late, se elevan al pasar el ratón y abren su parte del viaje.
 * - Modo decorar: tocar selecciona cualquier mueble y el seleccionado se arrastra por el suelo
 *   (ajustado a la cuadrícula; la cámara se bloquea mientras se arrastra).
 */
import { memo, useEffect, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { snap, type Item } from '../lib/layout'
import { PIECES } from './furniture/catalog'
import { ACTION_OF, SPECS, type RoomAction } from './furniture/specs'
import { TAP_DELAY } from './furniture/tapAnim'

export interface FurnitureEvents {
  /** Al tocar un objeto con acción. */
  onAction?: (action: RoomAction) => void
  /** Al pasar por encima (o salir: null), para mostrar su nombre. */
  onHover?: (action: RoomAction | null) => void
}

/** Modo decorar: selección y movimiento de muebles. */
export interface EditEvents {
  selected: string | null
  onSelect: (id: string) => void
  /** Al soltar un mueble arrastrado (posición ya ajustada a la cuadrícula). */
  onMove: (item: Item, x: number, z: number) => void
}

/** Más de esto (px) entre pulsar y soltar = el usuario estaba girando la cámara, no tocando. */
const DRAG_TOLERANCE = 6
const ACTION_COLOR = '#f0603c'
const SELECT_COLOR = '#38bdf8'

/** Halo en el suelo bajo los objetos interactivos: late suave y se ilumina al pasar por encima o al seleccionarlo. */
function Halo({ radius, active, color = ACTION_COLOR }: { radius: number; active: boolean; color?: string }) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    const m = ref.current?.material as MeshBasicMaterial | undefined
    if (m) m.opacity = active ? 0.75 : 0.3 + 0.18 * Math.sin(clock.elapsedTime * 2.4)
  })
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={0.012}>
      <ringGeometry args={[radius * 0.82, radius, 48]} />
      <meshBasicMaterial color={color} transparent depthWrite={false} />
    </mesh>
  )
}

const pointer = (on: boolean) => { document.body.style.cursor = on ? 'pointer' : '' }

const Placed = memo(function Placed({ item, onAction, onHover, edit, onGrab }: { item: Item; edit?: EditEvents; onGrab?: (item: Item) => void } & FurnitureEvents) {
  const Piece = PIECES[item.type]
  const action = onAction && !edit ? ACTION_OF[item.type] : undefined
  const selected = edit?.selected === item.id
  const [hover, setHover] = useState(false)
  const lift = useRef<Group>(null)
  /** Momento (reloj de la escena) del último toque: la pieza lo usa para animarse. */
  const [tap, setTap] = useState<number>()
  const clock = useThree((s) => s.clock)

  // Elevación suave al pasar por encima (o mientras está seleccionado).
  useFrame(() => {
    if (!lift.current) return
    const target = (hover || selected) && item.type !== 'wallmap' ? 0.06 : 0
    lift.current.position.y += (target - lift.current.position.y) * 0.2
  })

  const radius = Math.max(...SPECS[item.type].size) * 0.62
  const piece = (
    <group position={[item.x, 0, item.z]} rotation={[0, (-item.rot * Math.PI) / 2, 0]}>
      <group ref={lift}>
        <Piece color={item.color} tap={tap} />
      </group>
      {selected && <Halo radius={radius} active color={SELECT_COLOR} />}
      {action && item.type !== 'wallmap' && <Halo radius={radius} active={hover} />}
    </group>
  )
  if (!action && !edit) return piece

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(true)
    if (action) onHover?.(action)
    pointer(true)
  }
  const out = () => {
    setHover(false)
    onHover?.(null)
    pointer(false)
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > DRAG_TOLERANCE) return
    if (edit) edit.onSelect(item.id)
    else if (action) {
      // Primero se anima el objeto (abrir la maleta, la moneda…) y después se abre su parte del viaje.
      setTap(clock.elapsedTime)
      setTimeout(() => onAction?.(action), TAP_DELAY)
    }
  }
  const down = (e: ThreeEvent<PointerEvent>) => {
    if (!selected) return
    e.stopPropagation()
    onGrab?.(item)
  }
  return <group onPointerOver={over} onPointerOut={out} onClick={click} onPointerDown={down}>{piece}</group>
})

/**
 * Suelo invisible que recibe el puntero mientras se arrastra un mueble.
 * Bloquea la cámara durante el arrastre y suelta también si el dedo sale del lienzo.
 */
function DragPlane({ item, onDrag, onDrop }: { item: Item; onDrag: (x: number, z: number) => void; onDrop: () => void }) {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const controls = get().controls as { enabled: boolean } | null
    if (controls) controls.enabled = false
    return () => { if (controls) controls.enabled = true }
  }, [get])
  useEffect(() => {
    window.addEventListener('pointerup', onDrop)
    return () => window.removeEventListener('pointerup', onDrop)
  }, [onDrop])
  const move = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const [x, z] = snap(item.type, item.rot, e.point.x, e.point.z)
    onDrag(x, z)
  }
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.02} onPointerMove={move}>
      <planeGeometry args={[40, 40]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

export default function Furniture({ layout, edit, ...events }: { layout: Item[]; edit?: EditEvents } & FurnitureEvents) {
  const [drag, setDrag] = useState<{ item: Item; x: number; z: number } | null>(null)
  const onDrop = () => {
    if (drag && (drag.x !== drag.item.x || drag.z !== drag.item.z)) edit?.onMove(drag.item, drag.x, drag.z)
    setDrag(null)
  }

  return (
    <>
      {layout.map((item) => (
        <Placed key={item.id} item={drag?.item.id === item.id ? { ...item, x: drag.x, z: drag.z } : item} {...events}
          edit={edit} onGrab={edit ? (it) => setDrag({ item: it, x: it.x, z: it.z }) : undefined} />
      ))}
      {drag && <DragPlane item={drag.item} onDrag={(x, z) => setDrag((d) => d && { ...d, x, z })} onDrop={onDrop} />}
    </>
  )
}
