/**
 * Carcasa de la habitación: suelo de tarima, dos paredes, rodapiés y ventana.
 * Las paredes son las del fondo (−z y −x) para que la vista isométrica quede abierta.
 */
import { Grid } from '@react-three/drei'
import { material } from './materials'
import { DEFAULT_THEME, type RoomTheme } from './theme'


const WALL_H = 2.6
const WALL_T = 0.12

interface Props {
  width?: number
  depth?: number
  theme?: RoomTheme
  /** Muestra la cuadrícula de colocación (snap-to-grid). */
  showGrid?: boolean
}

export default function RoomShell({ width = 6, depth = 6, theme = DEFAULT_THEME, showGrid = false }: Props) {
  const hw = width / 2
  const hd = depth / 2
  return (
    <group>
      {/* Suelo */}
      <mesh position={[0, -0.05, 0]} receiveShadow material={material('floor', theme.floor)}>
        <boxGeometry args={[width, 0.1, depth]} />
      </mesh>
      {/* Zócalo del bloque, visto desde la cámara */}
      <mesh position={[0, -0.25, 0]} material={material('plaster', '#5b5266')}>
        <boxGeometry args={[width + 0.02, 0.3, depth + 0.02]} />
      </mesh>

      {/* Pared del fondo (−z) con ventana */}
      <group position={[0, WALL_H / 2, -hd - WALL_T / 2]}>
        <WallWithWindow width={width + WALL_T} theme={theme} />
      </group>
      {/* Pared lateral (−x) */}
      <mesh position={[-hw - WALL_T / 2, WALL_H / 2, -WALL_T / 2]} receiveShadow castShadow material={material('plaster', theme.accentWall)}>
        <boxGeometry args={[WALL_T, WALL_H, depth + WALL_T]} />
      </mesh>

      {/* Rodapiés */}
      <mesh position={[0, 0.05, -hd + 0.01]} material={material('wood', theme.trim)}>
        <boxGeometry args={[width, 0.1, 0.02]} />
      </mesh>
      <mesh position={[-hw + 0.01, 0.05, 0]} material={material('wood', theme.trim)}>
        <boxGeometry args={[0.02, 0.1, depth]} />
      </mesh>

      {showGrid && (
        <Grid
          position={[0, 0.002, 0]}
          args={[width, depth]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#7a644c"
          sectionSize={1}
          sectionThickness={0.8}
          sectionColor="#5b4632"
          fadeDistance={40}
        />
      )}
    </group>
  )
}

/**
 * Pared con un hueco de ventana construido con 4 bloques (evita CSG en tiempo real),
 * más marco y cristal translúcido.
 */
function WallWithWindow({ width, theme }: { width: number; theme: RoomTheme }) {
  const winW = 1.6
  const winH = 1.2
  const sill = 0.9
  const wx = 0.8 // desplazamiento horizontal de la ventana
  const wall = material('plaster', theme.wall)
  const left = width / 2 + wx - winW / 2
  const right = width / 2 - wx - winW / 2
  const top = WALL_H - sill - winH
  const y0 = -WALL_H / 2
  const pieces: Array<[number, number, number, number]> = [
    // [x, y, ancho, alto]
    [-width / 2 + left / 2, 0, left, WALL_H],
    [width / 2 - right / 2, 0, right, WALL_H],
    [wx, y0 + sill / 2, winW, sill],
    [wx, WALL_H / 2 - top / 2, winW, top],
  ]
  return (
    <group>
      {pieces.map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0]} material={wall} receiveShadow castShadow>
          <boxGeometry args={[w, h, WALL_T]} />
        </mesh>
      ))}
      <group position={[wx, y0 + sill + winH / 2, 0]}>
        {/* Marco */}
        {[
          [0, winH / 2, winW + 0.08, 0.06],
          [0, -winH / 2, winW + 0.08, 0.06],
          [-winW / 2, 0, 0.06, winH],
          [winW / 2, 0, 0.06, winH],
          [0, 0, 0.04, winH],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.02]} material={material('wood', theme.trim)} castShadow>
            <boxGeometry args={[w, h, 0.08]} />
          </mesh>
        ))}
        {/* Cielo exterior luminoso tras el cristal */}
        <mesh position={[0, 0, -0.04]}>
          <planeGeometry args={[winW, winH]} />
          <meshBasicMaterial color="#cfe6ff" toneMapped={false} />
        </mesh>
        <mesh material={material('glass', '#e8f4ff')}>
          <boxGeometry args={[winW, winH, 0.02]} />
        </mesh>
        {/* Alféizar */}
        <mesh position={[0, -winH / 2 - 0.04, 0.1]} material={material('wood', theme.trim)} castShadow receiveShadow>
          <boxGeometry args={[winW + 0.2, 0.05, 0.22]} />
        </mesh>
      </group>
    </group>
  )
}
