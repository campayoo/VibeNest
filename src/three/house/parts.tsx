/**
 * Piezas de arquitectura y de exterior con las que se montan los tipos de casa (forms.tsx):
 * paredes por hiladas (tablas o troncos, con instancias: una sola llamada de dibujo por pared),
 * ventana, aleros, parcela de terreno y vegetación low-poly.
 * Coordenadas de pared: x a lo largo de la pared, y hacia arriba, +z hacia dentro de la habitación
 * (la cara interior queda en z = 0).
 */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { Color, InstancedMesh, Object3D, Shape } from 'three'
import { ROOM_D, ROOM_W } from '../../lib/layout'
import { material, type MaterialKind } from '../materials'
import type { RoomTheme } from '../theme'

export type V3 = [number, number, number]

/** Medio lado de la habitación y grosor de pared (m). */
export const HW = ROOM_W / 2
export const HD = ROOM_D / 2
export const WALL_T = 0.12
/** Ventana de la pared del fondo: centro x, alféizar, ancho y alto. Igual en todas las casas para no pisar lo que cuelga. */
export const WIN = { x: 0.8, sill: 0.9, w: 1.6, h: 1.2 }

/** Mezcla dos colores (t = 0 → a, 1 → b). */
export const mix = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`

/** Caja simple con sombras y material compartido. */
export function Box({ size, position, rotation, kind, color, shadow = true }: { size: V3; position: V3; rotation?: V3; kind: MaterialKind; color: string; shadow?: boolean }) {
  return (
    <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow material={material(kind, color)}>
      <boxGeometry args={size} />
    </mesh>
  )
}

/** Monta sus hijos en el sistema de una pared: la del fondo (−z) o la izquierda (−x). */
export function Wall({ side, children }: { side: 'back' | 'left'; children: ReactNode }) {
  return side === 'back'
    ? <group position={[0, 0, -HD]}>{children}</group>
    : <group position={[-HW, 0, 0]} rotation={[0, Math.PI / 2, 0]}>{children}</group>
}

/** Suelo de la habitación con la paleta del estilo. */
export function Floor({ theme }: { theme: RoomTheme }) {
  return <Box size={[ROOM_W, 0.1, ROOM_D]} position={[0, -0.05, 0]} kind={theme.floorKind ?? 'floor'} color={theme.floor} shadow={false} />
}

/** Rodapiés de las dos paredes. */
export function Skirting({ color }: { color: string }) {
  return (
    <>
      <Box size={[ROOM_W, 0.1, 0.02]} position={[0, 0.05, -HD + 0.01]} kind="wood" color={color} shadow={false} />
      <Box size={[0.02, 0.1, ROOM_D]} position={[-HW + 0.01, 0.05, 0]} kind="wood" color={color} shadow={false} />
    </>
  )
}

/* ——— Paredes por hiladas ——— */

/** Tramo de una hilada: centro (x, y), largo y desfase hacia dentro/fuera. */
export interface Seg { x: number; y: number; len: number; dz?: number }

/**
 * Hiladas de una pared de `from` a `to` hasta la altura `height`, cada `row` m, empezando en `phase`.
 * Las que cruzan la ventana se parten en dos. `stagger` alterna un pequeño desfase (tablas solapadas).
 */
export function courses(from: number, to: number, height: number, row: number, opts: { phase?: number; window?: boolean; stagger?: number } = {}): Seg[] {
  const segs: Seg[] = []
  const [wl, wr] = [WIN.x - WIN.w / 2, WIN.x + WIN.w / 2]
  let i = 0
  for (let y = (opts.phase ?? 0) + row / 2; y < height; y += row, i++) {
    const dz = opts.stagger && i % 2 ? opts.stagger : 0
    const cut = opts.window && y + row / 2 > WIN.sill && y - row / 2 < WIN.sill + WIN.h
    const spans: Array<[number, number]> = cut ? [[from, wl], [wr, to]] : [[from, to]]
    for (const [a, b] of spans) segs.push({ x: (a + b) / 2, y, len: b - a, dz })
  }
  return segs
}

/**
 * Piezas verticales (cañas de bambú) de `from` a `to` cada `step` m; en la ventana solo quedan
 * los trozos de debajo del alféizar y de encima del dintel. `len` es la altura de cada pieza.
 */
export function poles(from: number, to: number, height: number, step: number, window = false): Seg[] {
  const segs: Seg[] = []
  const top = WIN.sill + WIN.h
  for (let x = from + step / 2; x < to; x += step) {
    const inWindow = window && x > WIN.x - WIN.w / 2 - step / 2 && x < WIN.x + WIN.w / 2 + step / 2
    const spans: Array<[number, number]> = inWindow ? [[0, WIN.sill], [top, height]] : [[0, height]]
    for (const [a, b] of spans) segs.push({ x, y: (a + b) / 2, len: b - a })
  }
  return segs
}

const dummy = new Object3D()

/**
 * Hiladas dibujadas con instancias: tablas (cajas) o troncos (cilindros tumbados). Cada pieza lleva un
 * tono ligeramente distinto para que la madera no parezca de plástico.
 */
export function Courses({ segs, log = false, vertical = false, row, depth = WALL_T, color, kind = 'wood' }: {
  segs: Seg[]; log?: boolean; vertical?: boolean; row: number; depth?: number; color: string; kind?: MaterialKind
}) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const tone = new Color()
    segs.forEach((s, i) => {
      dummy.position.set(s.x, s.y, -depth / 2 + (s.dz ?? 0))
      // Piezas verticales (cañas): el largo va en y. Troncos: cilindro tumbado a lo largo de x.
      dummy.rotation.set(0, 0, log && !vertical ? Math.PI / 2 : 0)
      if (log) dummy.scale.set(row, s.len, row)
      else if (vertical) dummy.scale.set(row * 0.96, s.len, depth)
      else dummy.scale.set(s.len, row * 0.96, depth)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      // Variación estable (no aleatoria): misma pared, mismo aspecto en cada carga.
      const v = 0.86 + ((i * 37) % 11) / 75
      mesh.setColorAt(i, tone.setScalar(v))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [segs, log, vertical, row, depth])
  return (
    <instancedMesh key={segs.length} ref={ref} args={[undefined, undefined, segs.length]} material={material(kind, color)} castShadow receiveShadow>
      {log ? <cylinderGeometry args={[0.5, 0.5, 1, 14]} /> : <boxGeometry />}
    </instancedMesh>
  )
}

/* ——— Ventana ——— */

/** Lo que se ve por la ventana. */
export type WindowView = 'sky' | 'sea' | 'mountain' | 'city' | 'garden'

/** Rectángulos del paisaje [x, y, ancho, alto, color] relativos al centro de la ventana (1,6 × 1,2). */
const VIEW_RECTS: Record<WindowView, Array<[number, number, number, number, string]>> = {
  sky: [],
  sea: [[0, -0.36, 1.6, 0.48, '#2f9fbf'], [0, -0.13, 1.6, 0.03, '#bfe9f2']],
  mountain: [[0, -0.5, 1.6, 0.2, '#f4f7fb']],
  city: [[-0.55, -0.3, 0.32, 0.6, '#8e9aab'], [-0.15, -0.38, 0.36, 0.44, '#a9b4c2'], [0.25, -0.2, 0.26, 0.8, '#7f8b9c'], [0.6, -0.34, 0.4, 0.52, '#9aa6b5']],
  garden: [[0, -0.45, 1.6, 0.3, '#7fb069'], [-0.4, -0.2, 0.5, 0.3, '#5f9150'], [0.45, -0.22, 0.4, 0.26, '#6a9c58']],
}

/** Montañas nevadas vistas por la ventana (triángulos). */
function Peaks() {
  const shape = useMemo(() => {
    const s = new Shape()
    s.moveTo(-0.8, -0.4)
    s.lineTo(-0.35, 0.25)
    s.lineTo(0, -0.05)
    s.lineTo(0.35, 0.35)
    s.lineTo(0.8, -0.2)
    s.lineTo(0.8, -0.4)
    s.closePath()
    return s
  }, [])
  return (
    <mesh position={[0, 0, -0.035]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color="#9fb3c8" toneMapped={false} />
    </mesh>
  )
}

/** Marco, cristal, alféizar y paisaje. `grid` = ventana de fábrica con cuarterones metálicos. */
export function WindowUnit({ frame, view = 'sky', grid = false }: { frame: string; view?: WindowView; grid?: boolean }) {
  const { w, h } = WIN
  const bars: Array<[number, number, number, number]> = [
    [0, h / 2, w + 0.08, 0.06], [0, -h / 2, w + 0.08, 0.06], [-w / 2, 0, 0.06, h], [w / 2, 0, 0.06, h],
    ...(grid
      ? ([[-w / 6, 0, 0.03, h], [w / 6, 0, 0.03, h], [0, h / 6, w, 0.03], [0, -h / 6, w, 0.03]] as Array<[number, number, number, number]>)
      : ([[0, 0, 0.04, h]] as Array<[number, number, number, number]>)),
  ]
  const frameKind: MaterialKind = grid ? 'metal' : 'wood'
  return (
    <group position={[WIN.x, WIN.sill + h / 2, -WALL_T / 2]}>
      {bars.map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0.02]} material={material(frameKind, frame)} castShadow>
          <boxGeometry args={[bw, bh, 0.08]} />
        </mesh>
      ))}
      {/* Cielo luminoso y paisaje tras el cristal */}
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#cfe6ff" toneMapped={false} />
      </mesh>
      {view === 'mountain' && <Peaks />}
      {VIEW_RECTS[view].map(([x, y, rw, rh, c], i) => (
        <mesh key={i} position={[x, y, -0.03]}>
          <planeGeometry args={[rw, rh]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
      <mesh material={material('glass', '#e8f4ff')}>
        <boxGeometry args={[w, h, 0.02]} />
      </mesh>
      <Box size={[w + 0.2, 0.05, 0.22]} position={[0, -h / 2 - 0.04, 0.1]} kind={frameKind} color={frame} />
    </group>
  )
}

/** Pared lisa con el hueco de la ventana hecho con 4 bloques (sin CSG en tiempo real). */
export function WallWithWindow({ height, color, kind = 'plaster', from = -HW - WALL_T, to = HW }: {
  height: number; color: string; kind?: MaterialKind; from?: number; to?: number
}) {
  const { x: wx, w, sill, h } = WIN
  const top = height - sill - h
  const pieces: Array<[number, number, number, number]> = [
    // [x, y, ancho, alto]
    [(from + wx - w / 2) / 2, height / 2, wx - w / 2 - from, height],
    [(wx + w / 2 + to) / 2, height / 2, to - wx - w / 2, height],
    [wx, sill / 2, w, sill],
    [wx, height - top / 2, w, top],
  ]
  return (
    <>
      {pieces.map(([x, y, pw, ph], i) => (
        <mesh key={i} position={[x, y, -WALL_T / 2]} material={material(kind, color)} receiveShadow castShadow>
          <boxGeometry args={[pw, ph, WALL_T]} />
        </mesh>
      ))}
    </>
  )
}

/** Pared lisa sin huecos (la lateral). */
export function SolidWall({ height, color, kind = 'plaster', from = -HD, to = HD }: { height: number; color: string; kind?: MaterialKind; from?: number; to?: number }) {
  return <Box size={[to - from, height, WALL_T]} position={[(from + to) / 2, height / 2, -WALL_T / 2]} kind={kind} color={color} />
}

/**
 * Alero inclinado sobre una pared: sale hacia fuera y cae con la pendiente `slope` (rad).
 * Paja en la casa de playa, teja en la rural.
 */
export function Eave({ y, from, to, width = 1, slope = 0.4, kind, color }: {
  y: number; from: number; to: number; width?: number; slope?: number; kind: MaterialKind; color: string
}) {
  const th = 0.14
  return (
    <group position={[(from + to) / 2, y, 0.18]} rotation={[-slope, 0, 0]}>
      <Box size={[to - from, th, width]} position={[0, th / 2, -width / 2]} kind={kind} color={color} />
      {/* Canto del alero, algo más oscuro */}
      <Box size={[to - from, th * 1.4, 0.08]} position={[0, th / 2, -width]} kind={kind} color={mix(color, '#3a2a1a', 0.3)} />
    </group>
  )
}

/* ——— Exterior ——— */

/** Parcela de terreno bajo la casa: capa de superficie y tierra debajo, como una maqueta. */
export function Plot({ x0, x1, z0, z1, top, kind, color, earth, depth = 0.5 }: {
  x0: number; x1: number; z0: number; z1: number; top: number; kind: MaterialKind; color: string; earth: string; depth?: number
}) {
  const [cx, cz, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0]
  return (
    <group>
      <Box size={[w, 0.08, d]} position={[cx, top - 0.04, cz]} kind={kind} color={color} shadow={false} />
      <Box size={[w, depth, d]} position={[cx, top - 0.08 - depth / 2, cz]} kind="plaster" color={earth} shadow={false} />
    </group>
  )
}

/** Montículo suave (nieve, arena, hierba). */
export function Mound({ position, r, color, kind = 'snow' }: { position: V3; r: number; color: string; kind?: MaterialKind }) {
  return (
    <mesh position={position} scale={[1, 0.35, 1]} receiveShadow material={material(kind, color)}>
      <sphereGeometry args={[r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
  )
}

/** Abeto low-poly: tronco y tres pisos de cono; con nieve, cada piso lleva su capa blanca. */
export function Pine({ position, h = 3, snow = false }: { position: V3; h?: number; snow?: boolean }) {
  const tiers = [0, 1, 2]
  return (
    <group position={position}>
      <mesh position={[0, h * 0.12, 0]} castShadow material={material('wood', '#6b4a33')}>
        <cylinderGeometry args={[0.08, 0.11, h * 0.24, 8]} />
      </mesh>
      {tiers.map((i) => {
        const r = (0.62 - i * 0.15) * (h / 3)
        const y = h * (0.32 + i * 0.22)
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh castShadow receiveShadow material={material('leaf', '#2f5d46')}>
              <coneGeometry args={[r, h * 0.36, 9]} />
            </mesh>
            {snow && (
              <mesh position={[0, h * 0.07, 0]} material={material('snow', '#f7fafc')}>
                <coneGeometry args={[r * 0.68, h * 0.22, 9]} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}

/** Palmera: tronco curvo por tramos, hojas caídas en abanico y cocos. `lean` inclina hacia +x. */
export function Palm({ position, h = 3.4, lean = 0.5, turn = 0 }: { position: V3; h?: number; lean?: number; turn?: number }) {
  const n = 7
  const seg = h / n
  // Punto i del tronco: se va curvando con el cuadrado de la altura.
  const pt = (i: number): V3 => [lean * (i / n) ** 2, i * seg, 0]
  const top = pt(n)
  return (
    <group position={position} rotation={[0, turn, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const [a, b] = [pt(i), pt(i + 1)]
        const tilt = Math.atan2(b[0] - a[0], seg)
        return (
          <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation={[0, 0, -tilt]} castShadow material={material('wood', i % 2 ? '#9c7a55' : '#8a6a48')}>
            <cylinderGeometry args={[0.09 - i * 0.004, 0.11 - i * 0.004, seg * 1.02, 8]} />
          </mesh>
        )
      })}
      <group position={top}>
        {Array.from({ length: 9 }, (_, i) => (
          // Cada hoja: tramo interior que sale casi recto y tramo exterior que cae, algo más estrecho.
          <group key={i} rotation={[0, (i / 9) * Math.PI * 2 + i * 0.2, 0]}>
            <group rotation={[0, 0, 0.12 - (i % 3) * 0.1]}>
              <mesh position={[0.36, 0, 0]} castShadow material={material('leaf', i % 2 ? '#3f8f4a' : '#4c9a52')}>
                <boxGeometry args={[0.72, 0.025, 0.3]} />
              </mesh>
              <mesh position={[0.68 + 0.3, -0.16, 0]} rotation={[0, 0, -0.55]} castShadow material={material('leaf', i % 2 ? '#3a8445' : '#44904c')}>
                <boxGeometry args={[0.66, 0.025, 0.22]} />
              </mesh>
            </group>
          </group>
        ))}
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.12, -0.12, Math.sin(a) * 0.12]} castShadow material={material('wood', '#5a3f28')}>
            <sphereGeometry args={[0.08, 8, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Árbol de hoja: tronco y copa de tres bolas facetadas. */
export function LeafTree({ position, h = 3, color = '#5e8f4a' }: { position: V3; h?: number; color?: string }) {
  const r = h * 0.26
  return (
    <group position={position}>
      <mesh position={[0, h * 0.3, 0]} castShadow material={material('wood', '#6b4a33')}>
        <cylinderGeometry args={[0.09, 0.14, h * 0.6, 8]} />
      </mesh>
      {([[0, h * 0.72, 0, r], [r * 0.6, h * 0.62, r * 0.3, r * 0.75], [-r * 0.5, h * 0.6, -r * 0.4, r * 0.7]] as const).map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow material={material('leaf', i ? mix(color, '#2f4f2a', 0.2) : color)}>
          <icosahedronGeometry args={[s, 1]} />
        </mesh>
      ))}
    </group>
  )
}

/** Arbusto bajo, con flores opcionales. */
export function Bush({ position, r = 0.4, color = '#5f9150', flowers }: { position: V3; r?: number; color?: string; flowers?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, r * 0.6, 0]} scale={[1, 0.75, 1]} castShadow receiveShadow material={material('leaf', color)}>
        <icosahedronGeometry args={[r, 1]} />
      </mesh>
      {flowers && [0, 1.3, 2.6, 3.9, 5.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * r * 0.7, r * 0.95, Math.sin(a) * r * 0.7]} material={material('plastic', flowers)}>
          <sphereGeometry args={[0.05, 6, 5]} />
        </mesh>
      ))}
    </group>
  )
}

/** Valla o barandilla de madera a lo largo de x (gira el grupo para otros ejes). */
export function Fence({ from, to, h = 0.55, color, rails = 2, step = 0.75 }: { from: number; to: number; h?: number; color: string; rails?: number; step?: number }) {
  const posts = Math.max(1, Math.round((to - from) / step))
  return (
    <group>
      {Array.from({ length: posts + 1 }, (_, i) => (
        <Box key={i} size={[0.06, h, 0.06]} position={[from + ((to - from) * i) / posts, h / 2, 0]} kind="wood" color={color} />
      ))}
      {Array.from({ length: rails }, (_, i) => (
        <Box key={`r${i}`} size={[to - from, 0.05, 0.04]} position={[(from + to) / 2, h * (1 - i * 0.45) - 0.04, 0]} kind="wood" color={color} />
      ))}
    </group>
  )
}
