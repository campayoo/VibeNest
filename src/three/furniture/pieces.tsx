/**
 * Muebles procedurales (medidas en metros, origen en el suelo y centrados).
 * Cada pieza acepta un `color` principal para personalizarla desde el estudio.
 */
import { Block, Cyl, Legs, Soft } from './parts'

export interface PieceProps {
  color?: string
}

/** Cama de matrimonio con estructura de madera, colchón, edredón y almohadas. */
export function Bed({ color = '#8aa1b8' }: PieceProps) {
  return (
    <group>
      <Block size={[1.5, 0.28, 2.05]} position={[0, 0.2, 0]} kind="wood" color="#a47551" />
      <Block size={[1.5, 0.9, 0.07]} position={[0, 0.45, -1.02]} kind="wood" color="#8b5e3c" />
      <Soft size={[1.42, 0.22, 1.95]} position={[0, 0.44, 0.02]} kind="fabric" color="#f5f2ec" radius={0.08} />
      <Soft size={[1.46, 0.08, 1.35]} position={[0, 0.58, 0.32]} kind="fabric" color={color} radius={0.04} />
      {[-0.35, 0.35].map((x) => (
        <Soft key={x} size={[0.58, 0.14, 0.36]} position={[x, 0.62, -0.72]} rotation={[-0.25, 0, 0]} kind="fabric" color="#ffffff" radius={0.07} />
      ))}
    </group>
  )
}

/** Escritorio de madera con patas metálicas, monitor y taza. */
export function Desk({ color = '#c49a6c' }: PieceProps) {
  return (
    <group>
      <Block size={[1.4, 0.04, 0.7]} position={[0, 0.74, 0]} kind="wood" color={color} />
      <Legs w={1.4} d={0.7} h={0.72} color="#2b2b30" />
      <Block size={[0.62, 0.36, 0.03]} position={[0, 1.05, -0.18]} kind="plastic" color="#151518" />
      <Block size={[0.05, 0.14, 0.05]} position={[0, 0.83, -0.2]} kind="metal" color="#9aa0a6" />
      <Block size={[0.4, 0.015, 0.14]} position={[0, 0.77, 0.08]} kind="plastic" color="#e6e6e6" />
      <Cyl r={0.04} h={0.09} position={[0.5, 0.805, 0.1]} kind="ceramic" color="#f3efe7" />
    </group>
  )
}

/** Planta en maceta de cerámica con hojas facetadas. */
export function Plant({ color = '#4f8a4b' }: PieceProps) {
  const leaves: Array<[number, number, number, number]> = [
    [0, 0.85, 0, 0.32], [0.18, 0.7, 0.08, 0.22], [-0.16, 0.72, -0.06, 0.24], [0.05, 1.05, -0.08, 0.2],
  ]
  return (
    <group>
      <Cyl r={0.2} rBottom={0.15} h={0.42} position={[0, 0.21, 0]} kind="ceramic" color="#e9e2d6" />
      <Cyl r={0.18} h={0.02} position={[0, 0.42, 0]} kind="fabric" color="#4a3628" />
      <Cyl r={0.015} h={0.45} position={[0, 0.62, 0]} kind="wood" color="#5b4632" segments={6} />
      {leaves.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[s, 1]} />
          <meshStandardMaterial color={color} roughness={0.65} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/** Alfombra rectangular de tela. */
export function Rug({ color = '#d9c7a7' }: PieceProps) {
  return <Soft size={[1.8, 0.015, 1.2]} position={[0, 0.008, 0]} kind="fabric" color={color} radius={0.007} />
}

/** Maleta rígida de cabina con asa y ruedas. */
export function Suitcase({ color = '#2f8f83' }: PieceProps) {
  return (
    <group>
      <Soft size={[0.42, 0.62, 0.25]} position={[0, 0.36, 0]} kind="plastic" color={color} radius={0.05} />
      <Block size={[0.2, 0.03, 0.03]} position={[0, 0.69, 0]} kind="plastic" color="#1d1d1f" />
      {[-0.16, 0.16].map((x) => (
        <Cyl key={x} r={0.025} h={0.03} position={[x, 0.03, 0.08]} kind="plastic" color="#1d1d1f" segments={10} />
      ))}
    </group>
  )
}

/** Lámpara de pie con pantalla de tela que emite luz cálida. */
export function FloorLamp({ color = '#f3e9d8' }: PieceProps) {
  return (
    <group>
      <Cyl r={0.16} h={0.03} position={[0, 0.015, 0]} kind="metal" color="#2b2b30" />
      <Cyl r={0.015} h={1.4} position={[0, 0.72, 0]} kind="metal" color="#2b2b30" segments={8} />
      <mesh position={[0, 1.48, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 0.3, 24, 1, true]} />
        <meshStandardMaterial color={color} emissive="#ffcf8a" emissiveIntensity={0.6} roughness={0.9} side={2} />
      </mesh>
      <pointLight position={[0, 1.4, 0]} intensity={1.2} distance={3.5} color="#ffcf8a" />
    </group>
  )
}
