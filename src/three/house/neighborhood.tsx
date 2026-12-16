/**
 * El barrio que rodea al ático de ciudad, según la región del destino: así Lisboa no se parece a Nueva York.
 * Mismos solares para todos (detrás y a la izquierda, donde la cámara los ve por encima de las paredes);
 * cambian la altura, los colores de las fachadas, el tejado y algún detalle típico:
 * - mediterráneo: fachadas pastel y de azulejo bajo tejados de teja a cuatro aguas;
 * - japonés: casas bajas de madera con tejado gris oscuro y una pagoda;
 * - nórdico: casas estrechas de colores con tejado a dos aguas muy inclinado;
 * - parisino: piedra crema con mansarda de pizarra y chimeneas;
 * - británico: ladrillo con chimeneas de varios tiros;
 * - el resto (EE. UU., loft…): torres de pisos con depósito de agua en la azotea.
 * Las geometrías de tejado se crean una sola vez y se escalan a cada edificio.
 */
import { BufferGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape } from 'three'
import type { RoomStyleId } from '../../lib/roomStyle'
import { material } from '../materials'
import { Box } from './parts'

/** Solares: x, z, ancho, fondo (los mismos que tenía el skyline original). */
const LOTS: Array<[number, number, number, number]> = [
  [-2.5, -4.6, 1.9, 1.4], [-0.4, -4.7, 1.6, 1.6], [1.6, -4.5, 1.8, 1.2], [3.5, -4.6, 1.3, 1.4],
  [-4.6, -2.6, 1.4, 1.8], [-4.5, -0.3, 1.2, 1.7], [-4.7, 2.0, 1.5, 1.9],
]

type Roof = 'flat' | 'hip' | 'gable' | 'mansard'
interface Region {
  /** Altura de cada edificio (se recorre en ciclo). */
  heights: number[]
  facades: string[]
  roof: Roof
  roofColor: string
  /** Alto del tejado (m). */
  roofH?: number
  chimneys?: boolean
  /** Detalle que da carácter al barrio. */
  landmark?: 'tank' | 'pagoda'
}

type RegionId = 'american' | 'mediterranean' | 'japanese' | 'nordic' | 'parisian' | 'british'
const REGIONS: Record<RegionId, Region> = {
  american: { heights: [4.8, 4.4, 5.6, 4.9, 4.6, 5.2, 4.3], facades: ['#c7cfd9', '#e2d4c1', '#b8c2cf', '#d9c6ba', '#d6dbe2', '#c4cbbf', '#e4dbcc'], roof: 'flat', roofColor: '#3a3f46', landmark: 'tank' },
  mediterranean: { heights: [4.3, 4.7, 4.1, 4.5, 4.4, 4.0, 4.6], facades: ['#f2d16b', '#f4efe6', '#e9a89b', '#8fb3d9', '#f4efe6', '#e8c07a', '#d9e6ee'], roof: 'hip', roofColor: '#c4673f', roofH: 0.55 },
  japanese: { heights: [4.0, 4.3, 4.1, 3.9, 4.2, 4.0, 4.4], facades: ['#efe6d6', '#6b4a33', '#efe6d6', '#e9dfcb', '#5a3b28', '#efe6d6', '#e4d9c3'], roof: 'hip', roofColor: '#3c4048', roofH: 0.5, landmark: 'pagoda' },
  nordic: { heights: [4.6, 5.0, 4.7, 5.2, 4.8, 4.5, 5.0], facades: ['#d9a441', '#b5523b', '#6d8f8a', '#f1ece2', '#c9783f', '#e3c565', '#7c8fa6'], roof: 'gable', roofColor: '#2f3337', roofH: 1.1 },
  parisian: { heights: [5.0, 5.3, 5.1, 5.4, 5.2, 5.0, 5.3], facades: ['#e8dcc6', '#efe5d2', '#e3d5bd', '#ece2cf', '#e6d9c2', '#efe5d2', '#e1d3bb'], roof: 'mansard', roofColor: '#5b6670', roofH: 0.8, chimneys: true },
  british: { heights: [4.5, 4.8, 4.6, 4.9, 4.7, 4.4, 4.8], facades: ['#a5553d', '#8f4a36', '#b8664a', '#9b513b', '#e9e2d3', '#a5553d', '#8f4a36'], roof: 'gable', roofColor: '#4a4f57', roofH: 0.7, chimneys: true },
}
const REGION_OF: Partial<Record<RoomStyleId, RegionId>> = {
  mediterranean: 'mediterranean', japanese: 'japanese', nordic: 'nordic', parisian: 'parisian', british: 'british',
}

/** Tejado a cuatro aguas de base 1 × 1 y alto 1 (pirámide girada para que las aristas vayan a las esquinas). */
const HIP = new ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0)
/** Mansarda: pirámide truncada (techo plano arriba y faldones empinados), como en los tejados de París. */
const MANSARD = new CylinderGeometry(Math.SQRT1_2 * 0.55, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0)
/** Tejado a dos aguas: prisma triangular de base 1 × 1, alto 1, con la cumbrera a lo largo de z. */
const GABLE: BufferGeometry = new ExtrudeGeometry(new Shape().moveTo(-0.5, 0).lineTo(0.5, 0).lineTo(0, 1).closePath(), { depth: 1, bevelEnabled: false })
  .translate(0, 0, -0.5)
const ROOF_GEOMETRY: Record<Exclude<Roof, 'flat'>, BufferGeometry> = { hip: HIP, mansard: MANSARD, gable: GABLE }

export default function Neighborhood({ style, baseY }: { style?: RoomStyleId; baseY: number }) {
  const r = REGIONS[(style && REGION_OF[style]) ?? 'american']
  return (
    <group>
      {LOTS.map(([x, z, w, d], i) => {
        const h = r.heights[i % r.heights.length]
        const top = baseY + h
        const eave = r.roof === 'mansard' ? 0 : 0.2
        return (
          <group key={i}>
            <Box size={[w, h, d]} position={[x, baseY + h / 2, z]} kind="facade" color={r.facades[i % r.facades.length]} shadow={false} />
            {r.roof === 'flat'
              ? <Box size={[w + 0.06, 0.08, d + 0.06]} position={[x, top + 0.04, z]} kind="plaster" color="#d8d2c8" shadow={false} />
              : (
                <group position={[x, top, z]} scale={[w + eave, r.roofH ?? 0.6, d + eave]} rotation={[0, r.roof === 'gable' && w > d ? Math.PI / 2 : 0, 0]}>
                  <mesh geometry={ROOF_GEOMETRY[r.roof]} material={material('rooftiles', r.roofColor)} />
                </group>
              )}
            {r.chimneys && i % 2 === 0 && (
              <Box size={[0.22, 0.7, 0.22]} position={[x + w * 0.25, top + 0.35, z - d * 0.2]} kind="brick" color="#9b513b" shadow={false} />
            )}
          </group>
        )
      })}
      {r.landmark === 'tank' && <WaterTank position={[1.6, baseY + 5.6, -4.5]} />}
      {r.landmark === 'pagoda' && <Pagoda position={[3.6, baseY, -4.6]} />}
    </group>
  )
}

/** Depósito de agua sobre una azotea vecina (el de las ciudades americanas). */
function WaterTank({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.05, 0.4, 0.05]} position={[x, 0.2, z]} kind="wood" color="#4a3a2e" />
      ))}
      <mesh position={[0, 0.75, 0]} castShadow material={material('wood', '#8a6a4a')}>
        <cylinderGeometry args={[0.38, 0.38, 0.7, 14]} />
      </mesh>
      <mesh position={[0, 1.22, 0]} material={material('metal', '#3a3f46')}>
        <coneGeometry args={[0.42, 0.25, 14]} />
      </mesh>
    </group>
  )
}

/** Pagoda de cinco pisos (asoma por encima de las casas sin salirse del encuadre): cada planta más estrecha, con su tejado gris de aleros anchos y remate de bronce. */
function Pagoda({ position }: { position: [number, number, number] }) {
  const floors = [1.5, 1.3, 1.1, 0.9, 0.7]
  let y = 0
  return (
    <group position={position}>
      {floors.map((s, i) => {
        const fh = i === 0 ? 2.4 : 0.6
        const base = y
        y += fh + 0.3
        return (
          <group key={i}>
            <Box size={[s * 0.7, fh, s * 0.7]} position={[0, base + fh / 2, 0]} kind="wood" color="#8f2f24" shadow={false} />
            <group position={[0, base + fh, 0]} scale={[s + 0.35, 0.35, s + 0.35]}>
              <mesh geometry={HIP} material={material('rooftiles', '#3c4048')} />
            </group>
          </group>
        )
      })}
      <mesh position={[0, y + 0.3, 0]} material={material('metal', '#b08d57')}>
        <cylinderGeometry args={[0.04, 0.06, 0.9, 8]} />
      </mesh>
    </group>
  )
}
