/**
 * Piezas básicas con las que se construyen todos los muebles procedurales.
 * Todas proyectan y reciben sombra y usan materiales compartidos.
 */
import { RoundedBox } from '@react-three/drei'
import { material, type MaterialKind } from '../materials'

type V3 = [number, number, number]

interface PartProps {
  size: V3
  position?: V3
  rotation?: V3
  kind: MaterialKind
  color: string
}

/** Caja con aristas redondeadas (cojines, colchones, maletas…). */
export function Soft({ size, position, rotation, kind, color, radius = 0.05 }: PartProps & { radius?: number }) {
  return (
    <RoundedBox args={size} radius={Math.min(radius, ...size.map((s) => s / 2 - 0.001))} smoothness={3}
      position={position} rotation={rotation} castShadow receiveShadow material={material(kind, color)} />
  )
}

/** Caja de aristas vivas (tableros, patas, estantes). */
export function Block({ size, position, rotation, kind, color }: PartProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow material={material(kind, color)}>
      <boxGeometry args={size} />
    </mesh>
  )
}

/** Cilindro (patas, macetas, pies de lámpara). */
export function Cyl({ r, rBottom, h, position, kind, color, segments = 24 }: {
  r: number; rBottom?: number; h: number; position?: V3; kind: MaterialKind; color: string; segments?: number
}) {
  return (
    <mesh position={position} castShadow receiveShadow material={material(kind, color)}>
      <cylinderGeometry args={[r, rBottom ?? r, h, segments]} />
    </mesh>
  )
}

/** Cuatro patas en las esquinas de un rectángulo w×d, con altura h. */
export function Legs({ w, d, h, inset = 0.06, r = 0.025, kind = 'metal', color }: {
  w: number; d: number; h: number; inset?: number; r?: number; kind?: MaterialKind; color: string
}) {
  const x = w / 2 - inset
  const z = d / 2 - inset
  return (
    <>
      {[[-x, -z], [x, -z], [-x, z], [x, z]].map(([px, pz]) => (
        <Cyl key={`${px}${pz}`} r={r} h={h} position={[px, h / 2, pz]} kind={kind} color={color} segments={12} />
      ))}
    </>
  )
}
