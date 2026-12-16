/**
 * Los tipos de casa. Todos comparten la planta de 6 × 6 m con las paredes al fondo (−z) y a la
 * izquierda (−x), así los muebles y lo que cuelga de las paredes vale para todos; cambia todo lo demás:
 * cómo están hechas las paredes, el remate de arriba, sobre qué se apoya la casa y qué hay alrededor.
 * Los colores de dentro vienen del estilo del país (theme); los de fuera son propios de cada tipo.
 */
import { ROOM_D, ROOM_W } from '../../lib/layout'
import { material } from '../materials'
import type { RoomTheme } from '../theme'
import {
  Box, Bush, Courses, courses, Eave, Fence, Floor, HD, HW, LeafTree, Mound, mix, Palm, Pine, Plot, Skirting, SolidWall, Wall, WALL_T,
  poles, WallWithWindow, WindowUnit, WIN, type V3,
} from './parts'

interface FormProps { theme: RoomTheme }

/** Piso de siempre: dos paredes lisas sobre un zócalo (la casa original). */
export function FlatHouse({ theme }: FormProps) {
  const h = 2.6
  return (
    <group>
      <Floor theme={theme} />
      <Box size={[ROOM_W + 0.02, 0.3, ROOM_D + 0.02]} position={[0, -0.25, 0]} kind="plaster" color="#5b5266" shadow={false} />
      <Wall side="back">
        <WallWithWindow height={h} color={theme.wall} />
        <WindowUnit frame={theme.trim} />
      </Wall>
      <Wall side="left"><SolidWall height={h} color={theme.accentWall} from={-HD} to={HD + WALL_T} /></Wall>
      <Skirting color={theme.trim} />
    </group>
  )
}

/* ——— Casa de playa ——— */

const BEACH_GROUND = -0.75
/** Pilotes: perímetro de la planta. */
const STILTS = [-2.9, -0.97, 0.97, 2.9].flatMap((x) => [-2.9, -0.97, 0.97, 2.9].map((z) => [x, z] as const))
  .filter(([x, z]) => Math.abs(x) > 2 || Math.abs(z) > 2)

/** Casa de playa: tablas de madera, tejadillo de paja, sobre pilotes en la arena, con escalera, barandilla y mar. */
export function BeachHouse({ theme }: FormProps) {
  const h = 2.4
  const row = 0.24
  const g = BEACH_GROUND
  return (
    <group>
      {/* Arena, orilla y mar delante */}
      <Plot x0={-4} x1={4} z0={-4} z1={3.75} top={g} kind="sand" color="#ead6a8" earth="#c9a274" />
      <Box size={[8, 0.06, 0.12]} position={[0, g - 0.02, 3.78]} kind="plastic" color="#ffffff" shadow={false} />
      <Box size={[8, 0.45, 0.95]} position={[0, g - 0.31, 4.3]} kind="water" color="#35a9c4" shadow={false} />
      <Mound position={[-3.2, g, -3.3]} r={0.7} color="#e4cd9c" kind="sand" />

      {/* Tarima sobre vigas y pilotes */}
      <Floor theme={theme} />
      <Box size={[ROOM_W + 0.1, 0.16, ROOM_D + 0.1]} position={[0, -0.18, 0]} kind="wood" color="#8a6a4a" />
      {STILTS.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, (g - 0.26) / 2, z]} castShadow material={material('wood', '#7a5a3e')}>
          <cylinderGeometry args={[0.07, 0.08, -g - 0.26, 10]} />
        </mesh>
      ))}
      {/* Escalera hasta la arena y barandilla delante */}
      {[1, 2].map((i) => (
        <Box key={i} size={[1, -g - i * 0.25, 0.32]} position={[1.5, g + (-g - i * 0.25) / 2, HD + 0.16 + (i - 1) * 0.32]} kind="wood" color="#b08860" />
      ))}
      <group position={[0, 0, HD + 0.04]}>
        <Fence from={-HW} to={0.95} color={theme.trim} />
        <Fence from={2.05} to={HW} color={theme.trim} step={1} />
      </group>
      <group position={[HW + 0.04, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Fence from={-HD} to={HD} color={theme.trim} />
      </group>

      {/* Paredes de tablas solapadas y tejadillo de paja */}
      <Wall side="back">
        <Courses segs={courses(-HW - WALL_T, HW, h, row, { window: true, stagger: 0.015 })} row={row} color={theme.wall} />
        <WindowUnit frame={theme.trim} view="sea" />
        <Eave y={h} from={-HW - 1} to={HW + 0.35} width={1.05} slope={0.42} kind="thatch" color="#c9a86a" />
      </Wall>
      <Wall side="left">
        <Courses segs={courses(-HD, HD, h, row, { stagger: 0.015 })} row={row} color={theme.accentWall} />
        <Eave y={h} from={-HD - 0.35} to={HD} width={1.05} slope={0.42} kind="thatch" color="#c9a86a" />
      </Wall>
      <Box size={[0.14, h, 0.14]} position={[-HW - 0.05, h / 2, -HD - 0.05]} kind="wood" color={theme.trim} />

      {/* Palmeras, sombrilla y toalla */}
      <Palm position={[-3.55, g, 2.7]} h={3.3} lean={-0.7} />
      <Palm position={[2.4, g, -3.6]} h={4.1} lean={0.6} turn={0.6} />
      <group position={[-1.9, g, 3.4]}>
        <Box size={[0.03, 1.2, 0.03]} position={[0, 0.6, 0]} kind="metal" color="#e5e7eb" />
        <mesh position={[0, 1.22, 0]} castShadow material={material('fabric', '#f0603c')}>
          <coneGeometry args={[0.62, 0.28, 10]} />
        </mesh>
        <Box size={[0.9, 0.02, 0.45]} position={[0.55, 0.01, 0.05]} kind="fabric" color="#3aa6c0" shadow={false} />
      </group>
    </group>
  )
}

/* ——— Cabaña de montaña ——— */

const CABIN_ROW = 0.26
const CABIN_H = 2.6
/** Hastial: hiladas de troncos que se acortan hasta la cumbrera. */
const GABLE_ROWS = 5
const RIDGE = CABIN_H + (GABLE_ROWS + 0.4) * CABIN_ROW

/** Cabaña de troncos en la nieve: esquinas cruzadas, hastial con tejado nevado, chimenea de piedra y abetos. */
export function Cabin({ theme }: FormProps) {
  const g = -0.3
  const row = CABIN_ROW
  const back = courses(-HW - 0.38, HW + 0.3, CABIN_H, row, { window: true })
  const gable = Array.from({ length: GABLE_ROWS }, (_, k) => ({ x: -WALL_T / 2, y: CABIN_H + row * (k + 0.5), len: (ROOM_W + 0.7) * (1 - (k + 0.6) / (GABLE_ROWS + 0.6)) }))
  const logBack = mix(theme.wall, '#a2703f', 0.55)
  const logLeft = mix(theme.accentWall, '#a2703f', 0.55)
  // Faldones del tejado: del alero (x = ±3,5) a la cumbrera.
  const run = HW + 0.55
  const rise = RIDGE - CABIN_H + 0.1
  const pitch = Math.atan2(rise, run)
  const slab = Math.hypot(run, rise) + 0.1
  return (
    <group>
      <Plot x0={-4} x1={4} z0={-4} z1={4} top={g} kind="snow" color="#f4f7fb" earth="#8f8c88" />
      {([[-2.9, 3.4, 0.6], [3.4, -1.2, 0.5], [3.3, 3.2, 0.45], [-3.4, 0.2, 0.4]] as const).map(([x, z, r]) => (
        <Mound key={`${x}${z}`} position={[x, g, z]} r={r} color="#ffffff" />
      ))}

      {/* Zócalo de piedra y suelo */}
      <Box size={[ROOM_W + 0.3, 0.22, ROOM_D + 0.3]} position={[0, -0.19, 0]} kind="plaster" color="#9a948b" />
      <Floor theme={theme} />

      {/* Troncos: los de una pared van a media altura de los de la otra para cruzarse en la esquina */}
      <Wall side="back">
        <Courses segs={[...back, ...gable]} log row={row} depth={row} color={logBack} />
        <WindowUnit frame={mix(logBack, '#3b2a1e', 0.4)} view="mountain" />
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[(side * run) / 2 - WALL_T / 2, CABIN_H + rise / 2 + 0.16, -0.5]} rotation={[0, 0, -side * pitch]}>
            <Box size={[slab, 0.16, 1.1]} position={[0, 0, 0]} kind="wood" color="#5a3b28" />
            <Box size={[slab, 0.12, 1.14]} position={[0, 0.13, 0]} kind="snow" color="#ffffff" />
          </group>
        ))}
      </Wall>
      <Wall side="left">
        <Courses segs={courses(-HD - 0.3, HD + 0.38, CABIN_H, row, { phase: row / 2 })} log row={row} depth={row} color={logLeft} />
      </Wall>

      {/* Chimenea de piedra por fuera de la pared izquierda */}
      <Box size={[0.62, RIDGE + 0.4 - g, 0.74]} position={[-HW - 0.55, (RIDGE + 0.4 + g) / 2, -1.4]} kind="plaster" color="#8d867c" />
      <Box size={[0.72, 0.12, 0.84]} position={[-HW - 0.55, RIDGE + 0.45, -1.4]} kind="plaster" color="#6f6860" />
      <Box size={[0.6, 0.1, 0.72]} position={[-HW - 0.55, RIDGE + 0.56, -1.4]} kind="snow" color="#ffffff" />

      <Pine position={[-3.55, g, -3.5]} h={3.8} snow />
      <Pine position={[1.7, g, -3.7]} h={3.1} snow />
      <Pine position={[3.55, g, -3.35]} h={2.3} snow />
      <Pine position={[-3.6, g, 2.6]} h={2.6} snow />
      <Pine position={[3.55, g, 3.45]} h={1.5} snow />
    </group>
  )
}

/* ——— Ático en la ciudad ——— */

/** Edificios del fondo: [x, z, ancho, fondo, alto, color]. Arrancan a la altura de la base del ático. */
const SKYLINE: Array<[number, number, number, number, number, string]> = [
  [-2.5, -4.6, 1.9, 1.4, 4.8, '#c7cfd9'], [-0.4, -4.7, 1.6, 1.6, 4.4, '#e2d4c1'], [1.6, -4.5, 1.8, 1.2, 5.6, '#b8c2cf'],
  [3.5, -4.6, 1.3, 1.4, 4.9, '#d9c6ba'], [-4.6, -2.6, 1.4, 1.8, 4.6, '#d6dbe2'], [-4.5, -0.3, 1.2, 1.7, 5.2, '#c4cbbf'],
  [-4.7, 2.0, 1.5, 1.9, 4.3, '#e4dbcc'],
]
const BASE_Y = -1.6

/** Ático: azotea sobre un edificio con su fachada, pared de ladrillo visto, ventanal de fábrica y skyline. */
export function CityRooftop({ theme }: FormProps) {
  const h = 3
  const brick = mix(theme.accentWall, '#b8684a', 0.45)
  const facade = '#d8cfc2'
  return (
    <group>
      {/* Edificio bajo el ático: fachada, cornisa y ventanas encendidas en las dos caras que se ven */}
      <Box size={[ROOM_W + 0.3, -BASE_Y - 0.1, ROOM_D + 0.3]} position={[0, (BASE_Y - 0.1) / 2, 0]} kind="plaster" color={facade} shadow={false} />
      <Box size={[ROOM_W + 0.5, 0.12, ROOM_D + 0.5]} position={[0, -0.14, 0]} kind="plaster" color="#efe9df" />
      {[-1.9, 0, 1.9].flatMap((p, i) => [
        <Box key={`x${p}`} size={[0.02, 0.8, 0.85]} position={[HW + 0.16, -0.9, p]} kind={i === 1 ? 'plastic' : 'ceramic'} color={i === 1 ? '#ffd98a' : '#3d4b5e'} shadow={false} />,
        <Box key={`z${p}`} size={[0.85, 0.8, 0.02]} position={[p, -0.9, HD + 0.16]} kind={i === 2 ? 'plastic' : 'ceramic'} color={i === 2 ? '#ffd98a' : '#3d4b5e'} shadow={false} />,
      ])}
      <Floor theme={theme} />
      {/* Peto de la azotea delante */}
      <Box size={[ROOM_W + 0.3, 0.36, 0.14]} position={[0, 0.18, HD + 0.08]} kind="plaster" color="#e2dbd0" />
      <Box size={[0.14, 0.36, ROOM_D + 0.3]} position={[HW + 0.08, 0.18, 0]} kind="plaster" color="#e2dbd0" />

      <Wall side="back">
        <WallWithWindow height={h} color={theme.wall} />
        <WindowUnit frame="#26292e" view="city" grid />
      </Wall>
      <Wall side="left"><SolidWall height={h} color={brick} kind="brick" from={-HD} to={HD + WALL_T} /></Wall>
      <Skirting color={theme.trim} />
      {/* Remate de las paredes */}
      <Box size={[ROOM_W + WALL_T + 0.1, 0.1, WALL_T + 0.1]} position={[-WALL_T / 2, h + 0.05, -HD - WALL_T / 2]} kind="metal" color="#3a3f46" />
      <Box size={[WALL_T + 0.1, 0.1, ROOM_D + 0.1]} position={[-HW - WALL_T / 2, h + 0.05, 0]} kind="metal" color="#3a3f46" />

      {SKYLINE.map(([x, z, w, d, bh, c]) => (
        <Box key={`${x}${z}`} size={[w, bh, d]} position={[x, BASE_Y + bh / 2, z]} kind="facade" color={c} shadow={false} />
      ))}
      {/* Depósito de agua en una azotea vecina */}
      <group position={[1.6, BASE_Y + 5.6, -4.5]}>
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
    </group>
  )
}

/* ——— Casa rural ——— */

/** Casa rural: muro de piedra, viga de madera y alero de teja, en un prado con árboles, arbustos y valla. */
export function CountryHouse({ theme }: FormProps) {
  const h = 2.6
  const g = -0.3
  const stone = mix(theme.accentWall, '#d9cfbf', 0.6)
  const beam = '#6b4a33'
  return (
    <group>
      <Plot x0={-4} x1={4} z0={-4} z1={4} top={g} kind="grass" color="#8fbf6a" earth="#7a5a3e" />
      {/* Camino de tierra hasta la puerta */}
      <Box size={[0.9, 0.02, 0.9]} position={[1.5, g + 0.01, HD + 0.6]} kind="sand" color="#c9b089" shadow={false} />
      <Box size={[ROOM_W + 0.3, 0.22, ROOM_D + 0.3]} position={[0, -0.19, 0]} kind="plaster" color="#b3aa9b" />
      <Floor theme={theme} />

      <Wall side="back">
        <WallWithWindow height={h} color={theme.wall} />
        <WindowUnit frame={beam} view="garden" />
        <Box size={[ROOM_W + WALL_T + 0.3, 0.2, WALL_T + 0.1]} position={[-0.05, h + 0.1, -WALL_T / 2]} kind="wood" color={beam} />
        <Eave y={h + 0.2} from={-HW - 1} to={HW + 0.35} width={0.95} slope={0.38} kind="rooftiles" color="#c0603a" />
      </Wall>
      <Wall side="left">
        <SolidWall height={h} color={stone} kind="stone" from={-HD} to={HD + WALL_T} />
        <Box size={[ROOM_D + WALL_T + 0.3, 0.2, WALL_T + 0.1]} position={[0.05, h + 0.1, -WALL_T / 2]} kind="wood" color={beam} />
        <Eave y={h + 0.2} from={-HD - 0.35} to={HD} width={0.95} slope={0.38} kind="rooftiles" color="#c0603a" />
      </Wall>
      <Skirting color={theme.trim} />

      <LeafTree position={[-3.6, g, -3.6]} h={3.8} />
      <LeafTree position={[2.9, g, -3.6]} h={3.2} color="#6f9f4f" />
      <Bush position={[-3.55, g, 1.4]} r={0.42} flowers="#f4a6b8" />
      <Bush position={[-3.45, g, 3.3]} r={0.36} />
      <Bush position={[3.5, g, 0.6]} r={0.34} flowers="#ffd166" />
      <group position={[0, g, 3.8]}>
        <Fence from={-3.9} to={0.9} color="#8a6a4a" />
        <Fence from={2.1} to={3.9} color="#8a6a4a" />
      </group>
      <group position={[3.8, g, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Fence from={-3.9} to={3.9} color="#8a6a4a" />
      </group>
    </group>
  )
}

/* ——— Riad ——— */

/** Almenas del remate del riad a lo largo de una pared. */
function Merlons({ from, to, y, color }: { from: number; to: number; y: number; color: string }) {
  const n = Math.round((to - from) / 0.5)
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Box key={i} size={[0.26, 0.24, WALL_T + 0.04]} position={[from + 0.25 + i * 0.5, y + 0.12, -WALL_T / 2]} kind="plaster" color={color} />
      ))}
    </>
  )
}

/** Riad: muros de adobe con almenas, arco de herradura en la ventana, zócalo de zellige y patio con fuente. */
export function Riad({ theme }: FormProps) {
  const h = 2.8
  const g = -0.3
  const adobe = mix(theme.wall, '#e0b48a', 0.45)
  const side = mix(theme.accentWall, '#d9a77a', 0.6)
  return (
    <group>
      {/* Patio de baldosas con una fuente, macetas y una palmera */}
      <Plot x0={-4} x1={4} z0={-4} z1={4} top={g} kind="tiles" color="#e6c9a2" earth="#b98a60" />
      <group position={[3.3, g, 3.3]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow material={material('tiles', '#2f7f86')}>
          <cylinderGeometry args={[0.55, 0.6, 0.36, 8]} />
        </mesh>
        <mesh position={[0, 0.37, 0]} material={material('water', '#4fb3c2')}>
          <cylinderGeometry args={[0.47, 0.47, 0.02, 8]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow material={material('ceramic', '#e8dcc4')}>
          <cylinderGeometry args={[0.06, 0.12, 0.3, 8]} />
        </mesh>
      </group>
      <Palm position={[-3.45, g, 3.2]} h={3} lean={-0.5} />
      {([[3.5, -0.6], [3.5, 1.4]] as const).map(([x, z]) => (
        <group key={z} position={[x, g, z]}>
          <mesh position={[0, 0.2, 0]} castShadow material={material('ceramic', '#b5532f')}>
            <cylinderGeometry args={[0.2, 0.14, 0.4, 10]} />
          </mesh>
          <Bush position={[0, 0.35, 0]} r={0.28} color="#5f8f45" />
        </group>
      ))}
      <Box size={[ROOM_W + 0.3, 0.22, ROOM_D + 0.3]} position={[0, -0.19, 0]} kind="plaster" color={mix(adobe, '#8a5a3a', 0.25)} />
      <Floor theme={theme} />

      <Wall side="back">
        <WallWithWindow height={h} color={adobe} />
        <WindowUnit frame={theme.trim} view="garden" />
        {/* Arco de herradura sobre la ventana */}
        <mesh position={[WIN.x, WIN.sill + WIN.h, 0.03]} castShadow material={material('wood', theme.trim)}>
          <torusGeometry args={[WIN.w / 2, 0.06, 8, 24, Math.PI]} />
        </mesh>
        <Merlons from={-HW - WALL_T} to={HW} y={h} color={adobe} />
        <Box size={[ROOM_W + WALL_T, 0.5, 0.02]} position={[-WALL_T / 2, 0.25, 0.01]} kind="tiles" color={theme.accentWall} shadow={false} />
      </Wall>
      <Wall side="left">
        <SolidWall height={h} color={side} from={-HD} to={HD + WALL_T} />
        <Merlons from={-HD} to={HD} y={h} color={side} />
        <Box size={[ROOM_D, 0.5, 0.02]} position={[0, 0.25, 0.01]} kind="tiles" color={theme.trim} shadow={false} />
      </Wall>
    </group>
  )
}

/* ——— Bungaló en la selva ——— */

/** Bungaló en la selva: paredes de bambú, gran tejado de paja, sobre pilotes entre plantas tropicales. */
export function JungleBungalow({ theme }: FormProps) {
  const h = 2.4
  const g = -0.6
  const cane = mix(theme.wall, '#c9a86a', 0.55)
  const plants: Array<[V3, number, string]> = [
    [[-3.5, g, 1.2], 0.55, '#2f7a3f'], [[-3.4, g, 3.3], 0.5, '#3f8f4a'], [[3.45, g, 1.1], 0.5, '#2f7a3f'],
    [[3.5, g, 3.4], 0.42, '#4c9a52'], [[0.4, g, 3.55], 0.36, '#3a8445'],
  ]
  return (
    <group>
      <Plot x0={-4} x1={4} z0={-4} z1={4} top={g} kind="grass" color="#5f9a4a" earth="#6b4a33" />
      <Floor theme={theme} />
      <Box size={[ROOM_W + 0.1, 0.16, ROOM_D + 0.1]} position={[0, -0.18, 0]} kind="wood" color="#6b4a33" />
      {STILTS.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, (g - 0.26) / 2, z]} castShadow material={material('wood', '#5a3f28')}>
          <cylinderGeometry args={[0.07, 0.08, -g - 0.26, 10]} />
        </mesh>
      ))}
      <Box size={[1, -g - 0.3, 0.34]} position={[1.5, g + (-g - 0.3) / 2, HD + 0.17]} kind="wood" color="#8a6a48" />

      <Wall side="back">
        <Courses segs={poles(-HW - WALL_T, HW, h, 0.11, true)} log vertical row={0.11} depth={0.11} color={cane} />
        <WindowUnit frame="#5a3f28" view="garden" />
        <Eave y={h} from={-HW - 1.3} to={HW + 0.5} width={1.35} slope={0.6} kind="thatch" color="#b8955a" />
      </Wall>
      <Wall side="left">
        <Courses segs={poles(-HD, HD, h, 0.11)} log vertical row={0.11} depth={0.11} color={mix(theme.accentWall, '#c9a86a', 0.55)} />
        <Eave y={h} from={-HD - 0.5} to={HD} width={1.35} slope={0.6} kind="thatch" color="#b8955a" />
      </Wall>

      <Palm position={[-3.5, g, -3.4]} h={4.4} lean={0.4} />
      <Palm position={[3.3, g, -3.5]} h={3.4} lean={0.7} turn={1.2} />
      <LeafTree position={[-1.2, g, -3.65]} h={3.4} color="#2f6f3a" />
      {plants.map(([p, r, c]) => <Bush key={p.join()} position={p} r={r} color={c} flowers={r > 0.5 ? '#f472b6' : undefined} />)}
    </group>
  )
}
