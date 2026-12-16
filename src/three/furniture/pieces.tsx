/**
 * Muebles procedurales (medidas en metros, origen en el suelo y centrados).
 * Cada pieza acepta un `color` principal para personalizarla desde el estudio.
 */
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, Shape, type CanvasTexture, type Group } from 'three'
import { landTexture, toTexture } from '../globe/landTexture'
import { useRoomData, type RoomData } from '../RoomData'
import { Block, Cyl, Legs, Soft } from './parts'
import { clamp01, easeOutBack, hump, useTapAnim } from './tapAnim'

export interface PieceProps {
  color?: string
  /** Segundo del reloj de la escena en que se tocó (anima el objeto). Ver tapAnim.ts. */
  tap?: number
}

/** Cama de madera con cabecero, colchón, edredón y una almohada por plaza (doble o individual según el ancho). */
function BedFrame({ color, w, tap }: { color: string; w: number; tap?: number }) {
  const pillows = w > 1.2 ? [-w * 0.23, w * 0.23] : [0]
  // Al tocarla, el edredón se ahueca (sube, ondea y vuelve a caer) y las almohadas dan un saltito.
  const duvet = useRef<Group>(null)
  const pills = useRef<Group>(null)
  useTapAnim(tap, 0.9, (k) => {
    if (!duvet.current || !pills.current) return
    duvet.current.position.y = 0.14 * hump(k / 0.7)
    duvet.current.rotation.x = 0.08 * Math.sin(k * Math.PI * 3) * (1 - k)
    pills.current.position.y = 0.06 * hump((k - 0.15) / 0.5)
  })
  return (
    <group>
      <Block size={[w, 0.28, 2.05]} position={[0, 0.2, 0]} kind="wood" color="#a47551" />
      <Block size={[w, 0.9, 0.07]} position={[0, 0.45, -1.02]} kind="wood" color="#8b5e3c" />
      <Soft size={[w - 0.08, 0.22, 1.95]} position={[0, 0.44, 0.02]} kind="fabric" color="#f5f2ec" radius={0.08} />
      <group ref={duvet}>
        <Soft size={[w - 0.04, 0.08, 1.35]} position={[0, 0.58, 0.32]} kind="fabric" color={color} radius={0.04} />
      </group>
      <group ref={pills}>
        {pillows.map((x) => (
          <Soft key={x} size={[Math.min(0.58, w - 0.3), 0.14, 0.36]} position={[x, 0.62, -0.72]} rotation={[-0.25, 0, 0]} kind="fabric" color="#ffffff" radius={0.07} />
        ))}
      </group>
    </group>
  )
}

/** Cama doble (dos plazas). */
export function Bed({ color = '#8aa1b8', tap }: PieceProps) {
  return <BedFrame color={color} w={1.5} tap={tap} />
}

/** Cama individual: para quien viaja solo o la plaza impar del grupo. */
export function SingleBed({ color = '#9bb0a0', tap }: PieceProps) {
  return <BedFrame color={color} w={0.95} tap={tap} />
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

/**
 * Maleta rígida de cabina con asa y ruedas, en dos mitades: al tocarla la tapa se abre sobre su bisagra,
 * la ropa de dentro da un saltito y, al rato, se vuelve a cerrar.
 */
export function Suitcase({ color = '#2f8f83', tap }: PieceProps) {
  const lid = useRef<Group>(null)
  const clothes = useRef<Group>(null)
  useTapAnim(tap, 2.6, (k) => {
    if (!lid.current || !clothes.current) return
    // Abre (0-25 %) con un pequeño rebote, se queda abierta y cierra al final (80-100 %).
    const open = k < 0.25 ? easeOutBack(k / 0.25) : k < 0.8 ? 1 : 1 - clamp01((k - 0.8) / 0.2)
    lid.current.rotation.y = -1.9 * open
    clothes.current.position.y = 0.1 * hump((k - 0.12) / 0.3)
    clothes.current.visible = k > 0.02 && k < 0.98
  })
  return (
    <group>
      <Soft size={[0.42, 0.62, 0.13]} position={[0, 0.36, -0.06]} kind="plastic" color={color} radius={0.05} />
      {/* Ropa: camiseta azul, jersey granate y el pasaporte. Solo se ve con la tapa abierta. */}
      <group ref={clothes} visible={false}>
        <Block size={[0.3, 0.16, 0.05]} position={[0, 0.5, 0.02]} kind="fabric" color="#3b82f6" />
        <Block size={[0.3, 0.14, 0.05]} position={[0, 0.32, 0.02]} kind="fabric" color="#9f1239" />
        <Block size={[0.09, 0.12, 0.02]} position={[0.08, 0.66, 0.03]} kind="plastic" color="#7a2335" />
      </group>
      {/* Tapa: gira sobre el canto izquierdo (la bisagra). */}
      <group ref={lid} position={[-0.21, 0, 0.005]}>
        <Soft size={[0.42, 0.62, 0.12]} position={[0.21, 0.36, 0.06]} kind="plastic" color={color} radius={0.05} />
      </group>
      <Block size={[0.2, 0.03, 0.03]} position={[0, 0.69, -0.06]} kind="plastic" color="#1d1d1f" />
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

/** Litera de madera con dos colchones, barandilla y escalera. */
export function BunkBed({ color = '#7c9bb5' }: PieceProps) {
  const posts: Array<[number, number]> = [[-0.47, -0.97], [0.47, -0.97], [-0.47, 0.97], [0.47, 0.97]]
  return (
    <group>
      {posts.map(([x, z]) => (
        <Block key={`${x}${z}`} size={[0.07, 1.75, 0.07]} position={[x, 0.875, z]} kind="wood" color="#b88a5e" />
      ))}
      {[0.3, 1.25].map((y) => (
        <group key={y}>
          <Block size={[1, 0.08, 2]} position={[0, y, 0]} kind="wood" color="#b88a5e" />
          <Soft size={[0.9, 0.16, 1.9]} position={[0, y + 0.12, 0]} kind="fabric" color="#f5f2ec" radius={0.06} />
          <Soft size={[0.92, 0.06, 1.2]} position={[0, y + 0.22, 0.32]} kind="fabric" color={color} radius={0.03} />
          <Soft size={[0.5, 0.1, 0.3]} position={[0, y + 0.25, -0.72]} kind="fabric" color="#ffffff" radius={0.05} />
        </group>
      ))}
      <Block size={[0.04, 0.18, 1.3]} position={[0.47, 1.5, -0.3]} kind="wood" color="#b88a5e" />
      {/* Escalera */}
      {[0.55, 0.85, 1.15].map((y) => (
        <Block key={y} size={[0.04, 0.04, 0.4]} position={[0.5, y, 0.72]} kind="wood" color="#b88a5e" />
      ))}
    </group>
  )
}

/** Sofá de tres plazas tapizado. */
export function Sofa({ color = '#6b7c93' }: PieceProps) {
  return (
    <group>
      <Soft size={[2, 0.4, 0.9]} position={[0, 0.28, 0]} kind="fabric" color={color} radius={0.08} />
      <Soft size={[2, 0.5, 0.22]} position={[0, 0.65, -0.34]} kind="fabric" color={color} radius={0.1} />
      {[-0.92, 0.92].map((x) => (
        <Soft key={x} size={[0.2, 0.55, 0.9]} position={[x, 0.42, 0]} kind="fabric" color={color} radius={0.08} />
      ))}
      {[-0.42, 0.42].map((x) => (
        <Soft key={x} size={[0.8, 0.14, 0.62]} position={[x, 0.54, 0.08]} kind="fabric" color={color} radius={0.06} />
      ))}
      <Legs w={1.9} d={0.8} h={0.08} r={0.03} kind="wood" color="#3b2a1e" />
    </group>
  )
}

/** Pizarra blanca con caballete: abrirá el itinerario del viaje. */
/** Notas adhesivas que se clavan en la pizarra al tocarla: [x, y, color, giro]. */
const STICKIES: Array<[number, number, string, number]> = [[-0.36, 1.45, '#fde68a', -0.12], [0.34, 1.42, '#bfdbfe', 0.1], [0.02, 1.04, '#fbcfe8', -0.06]]

export function Whiteboard({ color = '#f8fafc', tap }: PieceProps) {
  // Al tocarla, la pizarra se balancea un poco y caen tres notas que se quedan un momento.
  const board = useRef<Group>(null)
  const notes = useRef<Group>(null)
  useTapAnim(tap, 2.4, (k) => {
    if (!board.current || !notes.current) return
    board.current.rotation.z = 0.025 * Math.sin(k * Math.PI * 6) * (1 - clamp01(k / 0.4))
    notes.current.children.forEach((n, i) => {
      const a = clamp01((k - i * 0.07) / 0.15)
      const out = clamp01((k - 0.85) / 0.15)
      n.scale.setScalar(Math.max(0.001, a < 1 ? easeOutBack(a) : 1 - out))
      n.position.y = STICKIES[i][1] + 0.25 * (1 - a) * (1 - a)
    })
  })
  const data = useRoomData()
  const key = data?.board ? [data.boardTitle, data.boardEmpty, ...data.board].join('\n') : ''
  // La textura solo se rehace cuando cambia el texto de la pizarra.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const writing = useMemo(() => (data?.board ? boardTexture({ ...data, board: data.board }) : null), [key])
  useEffect(() => () => writing?.dispose(), [writing])
  return (
    <group ref={board}>
      <group ref={notes}>
        {STICKIES.map(([x, y, c, r]) => (
          <group key={c} position={[x, y, 0.03]} rotation={[0, 0, r]} scale={0.001}>
            <Block size={[0.2, 0.2, 0.006]} kind="plastic" color={c} />
            <mesh position={[0, 0.08, 0.008]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#e11d48" /></mesh>
          </group>
        ))}
      </group>
      <Block size={[1.2, 0.8, 0.04]} position={[0, 1.25, 0]} kind="ceramic" color={color} />
      <Block size={[1.26, 0.86, 0.03]} position={[0, 1.25, -0.02]} kind="metal" color="#9aa0a6" />
      {writing ? (
        <mesh position={[0, 1.25, 0.021]}>
          <planeGeometry args={[1.16, 0.76]} />
          <meshStandardMaterial map={writing} roughness={0.35} />
        </mesh>
      ) : (
        [[-0.25, 1.38, '#f97316'], [0.2, 1.15, '#8b5cf6'], [-0.1, 1.05, '#10b981']].map(([x, y, c]) => (
          <Block key={c as string} size={[0.3, 0.03, 0.005]} position={[x as number, y as number, 0.025]} kind="plastic" color={c as string} />
        ))
      )}
      <Block size={[1.1, 0.03, 0.08]} position={[0, 0.83, 0.04]} kind="metal" color="#9aa0a6" />
      {[-0.5, 0.5].map((x) => (
        <Block key={x} size={[0.04, 1.65, 0.04]} position={[x, 0.82, -0.05]} rotation={[0.08, 0, 0]} kind="metal" color="#2b2b30" />
      ))}
    </group>
  )
}

/** Escribe los planes en la pizarra como si fuera a rotulador (colores alternos, máx. 6 líneas). */
function boardTexture({ boardTitle, board, boardEmpty }: RoomData & { board: string[] }): CanvasTexture {
  const W = 580
  const H = 380
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fbfbf8'
  ctx.fillRect(0, 0, W, H)
  const hand = '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive'
  ctx.fillStyle = '#d4462a'
  ctx.font = `bold 40px ${hand}`
  ctx.fillText(boardTitle, 28, 56)
  ctx.fillRect(28, 66, Math.min(ctx.measureText(boardTitle).width, W - 56), 4)
  const inks = ['#1d4ed8', '#0f766e', '#c2410c', '#be123c']
  ctx.font = `28px ${hand}`
  const lines = board.length ? board.slice(0, 6) : [boardEmpty]
  lines.forEach((text, i) => {
    ctx.fillStyle = board.length ? inks[i % inks.length] : '#64748b'
    let s = (board.length ? '• ' : '') + text
    while (ctx.measureText(s).width > W - 56 && s.length > 4) s = s.slice(0, -2)
    if (s !== (board.length ? '• ' : '') + text) s = s.trimEnd() + '…'
    ctx.fillText(s, 28, 116 + i * 44)
  })
  if (board.length > 6) {
    ctx.fillStyle = '#64748b'
    ctx.fillText(`+${board.length - 6}`, W - 80, H - 18)
  }
  return toTexture(canvas)
}

/** Hucha cerdito sobre un taburete: abrirá el presupuesto del grupo. */
export function PiggyBank({ color = '#f9a8d4', tap }: PieceProps) {
  // Al tocarla cae una moneda por la ranura y el cerdito da un salto con aplastamiento.
  const pig = useRef<Group>(null)
  const coin = useRef<Group>(null)
  useTapAnim(tap, 1.2, (k) => {
    if (!pig.current || !coin.current) return
    const fall = clamp01(k / 0.35)
    coin.current.position.y = 0.62 + 0.62 * (1 - fall * fall) + 0.14
    coin.current.rotation.y = k * 12
    coin.current.visible = k < 0.36
    const hop = hump((k - 0.35) / 0.45)
    pig.current.position.y = 0.62 + 0.1 * hop
    pig.current.scale.set(1 + 0.08 * hump((k - 0.33) / 0.12), 1 - 0.12 * hump((k - 0.33) / 0.12), 1)
    pig.current.rotation.z = 0.12 * Math.sin(k * Math.PI * 4) * (1 - k)
  })
  return (
    <group>
      <Cyl r={0.2} h={0.45} position={[0, 0.225, 0]} kind="wood" color="#c49a6c" />
      <group ref={coin} visible={false} rotation={[0, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.016, 20]} />
          <meshStandardMaterial color="#f5b82e" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <group ref={pig} position={[0, 0.62, 0]}>
        <mesh scale={[1.25, 1, 1]} castShadow>
          <sphereGeometry args={[0.16, 24, 16]} />
          <meshStandardMaterial color={color} roughness={0.3} />
        </mesh>
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.055, 0.06, 0.05, 16]} />
          <meshStandardMaterial color={color} roughness={0.3} />
        </mesh>
        {[[-0.08, -0.07], [0.08, -0.07], [-0.08, 0.07], [0.08, 0.07]].map(([x, z]) => (
          <Cyl key={`${x}${z}`} r={0.03} h={0.08} position={[x, -0.15, z]} kind="ceramic" color={color} segments={10} />
        ))}
        <Block size={[0.08, 0.01, 0.015]} position={[0, 0.16, 0]} kind="plastic" color="#1d1d1f" />
        <Cyl r={0.012} h={0.02} position={[-0.02, 0, 0]} kind="metal" color="#facc15" />
      </group>
    </group>
  )
}

/** Silla de escritorio. */
export function Chair({ color = '#334155' }: PieceProps) {
  return (
    <group>
      <Soft size={[0.46, 0.07, 0.46]} position={[0, 0.46, 0]} kind="fabric" color={color} radius={0.03} />
      <Soft size={[0.44, 0.45, 0.06]} position={[0, 0.74, -0.21]} kind="fabric" color={color} radius={0.03} />
      <Legs w={0.44} d={0.44} h={0.43} r={0.018} inset={0.04} color="#2b2b30" />
    </group>
  )
}

/** Avión de papel visto de lado (apunta a +x), para el vuelo sobre el mapa. */
const PAPER_PLANE = new Shape([[0.1, 0], [-0.08, 0.06], [-0.05, 0], [-0.08, -0.06]].map(([x, y]) => ({ x, y }) as never))

/** Mapamundi enmarcado colgado en la pared (misma trama de puntos que el globo): abre la ruta. */
export function WallMap({ color = '#8b5e3c', tap }: PieceProps) {
  const map = useMemo(() => landTexture(), [])
  // Al tocarlo, un avión de papel cruza el mapa en arco dejando un rastro de puntos.
  const plane = useRef<Group>(null)
  const dots = useRef<Group>(null)
  useTapAnim(tap, 0.9, (k) => {
    if (!plane.current || !dots.current) return
    const p = clamp01(k / 0.8)
    const at = (t: number): [number, number] => [-0.6 + 1.2 * t, -0.15 + 0.32 * Math.sin(t * Math.PI)]
    const [x, y] = at(p)
    const [x2, y2] = at(Math.min(p + 0.01, 1))
    plane.current.position.set(x, y, 0.03)
    plane.current.rotation.z = Math.atan2(y2 - y, x2 - x)
    plane.current.visible = k < 0.82
    dots.current.children.forEach((d, i) => {
      const t = (i + 1) / (dots.current!.children.length + 1)
      const [dx, dy] = at(t)
      d.position.set(dx, dy, 0.025)
      d.visible = p > t && k < 0.98
    })
  })
  return (
    <group position={[0, 1.95, 0]}>
      <group ref={plane} visible={false}>
        <mesh>
          <shapeGeometry args={[PAPER_PLANE]} />
          <meshBasicMaterial color="#ffffff" side={DoubleSide} />
        </mesh>
      </group>
      <group ref={dots}>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} visible={false}>
            <circleGeometry args={[0.018, 10]} />
            <meshBasicMaterial color="#f5a524" />
          </mesh>
        ))}
      </group>
      <Block size={[1.6, 0.86, 0.04]} position={[0, 0, -0.01]} kind="wood" color={color} />
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[1.5, 0.76]} />
        <meshStandardMaterial map={map} roughness={0.7} />
      </mesh>
    </group>
  )
}

/** Estantería de madera con libros de colores y una planta pequeña. */
export function Shelf({ color = '#a47551' }: PieceProps) {
  const books = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#f97316']
  return (
    <group>
      {[-0.44, 0.44].map((x) => <Block key={x} size={[0.04, 1.6, 0.35]} position={[x, 0.8, 0]} kind="wood" color={color} />)}
      {[0.04, 0.55, 1.05, 1.58].map((y) => <Block key={y} size={[0.92, 0.04, 0.35]} position={[0, y, 0]} kind="wood" color={color} />)}
      {[0.06, 0.57].flatMap((y, row) =>
        books.slice(row * 2, row * 2 + 4).map((c, i) => (
          <Block key={`${y}${c}`} size={[0.07, 0.3 + (i % 3) * 0.04, 0.24]} position={[-0.32 + i * 0.1 + row * 0.25, y + 0.17 + (i % 3) * 0.02, 0]} kind="plastic" color={c} />
        )))}
      <Cyl r={0.07} h={0.14} position={[0.2, 1.14, 0]} kind="ceramic" color="#f3efe7" />
      <mesh position={[0.2, 1.27, 0]} castShadow>
        <icosahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#4f8a4b" roughness={0.8} flatShading />
      </mesh>
    </group>
  )
}

/** Puf blando para el rincón de charla. */
export function Beanbag({ color = '#f59e0b' }: PieceProps) {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} scale={[1, 0.62, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.38, 24, 16]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.36, -0.12]} scale={[0.9, 0.5, 0.6]} castShadow>
        <sphereGeometry args={[0.32, 20, 14]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ——— Detalles de cada país (los elige roomStyle.ts) ——— */

/** Farol de suelo con luz cálida: de latón calado (Marruecos) o de papel (Japón), según el color del marco. */
export function Lantern({ color = '#c9a86a' }: PieceProps) {
  return (
    <group>
      <Cyl r={0.16} rBottom={0.2} h={0.06} position={[0, 0.03, 0]} kind="metal" color={color} />
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.5, 6]} />
        <meshStandardMaterial color="#ffe2b0" emissive="#ffb347" emissiveIntensity={0.9} roughness={0.6} />
      </mesh>
      {[0.1, 0.34, 0.58].map((y) => (
        <Cyl key={y} r={0.175} h={0.025} position={[0, y, 0]} kind="metal" color={color} segments={6} />
      ))}
      <Cyl r={0.04} rBottom={0.17} h={0.14} position={[0, 0.66, 0]} kind="metal" color={color} segments={6} />
      <pointLight position={[0, 0.34, 0]} color="#ffb860" intensity={0.6} distance={2.2} decay={2} />
    </group>
  )
}

/** Puf de cuero o cojín de suelo (zabuton, pouf marroquí). */
export function Pouf({ color = '#b3412f' }: PieceProps) {
  return (
    <group>
      <Cyl r={0.23} rBottom={0.24} h={0.3} position={[0, 0.15, 0]} kind="fabric" color={color} />
      <Soft size={[0.4, 0.06, 0.4]} position={[0, 0.31, 0]} kind="fabric" color={color} radius={0.03} />
    </group>
  )
}

/** Mesa baja de madera (chabudai japonesa, mesa de té). */
export function LowTable({ color = '#6b4a33' }: PieceProps) {
  return (
    <group>
      <Block size={[0.95, 0.05, 0.48]} position={[0, 0.3, 0]} kind="wood" color={color} />
      <Legs w={0.95} d={0.48} h={0.28} inset={0.07} r={0.03} kind="wood" color={color} />
      <Cyl r={0.05} h={0.08} position={[0.2, 0.37, 0]} kind="ceramic" color="#f5f2ec" />
      <Cyl r={0.045} h={0.06} position={[-0.1, 0.36, 0.05]} kind="ceramic" color="#3f6f5f" />
    </group>
  )
}

/** Tabla de surf apoyada en la pared (destinos de playa y trópico). */
export function Surfboard({ color = '#38bdf8' }: PieceProps) {
  return (
    <group position={[0, 0.95, -0.1]} rotation={[-0.18, 0, 0]}>
      <mesh scale={[1, 1, 0.18]} castShadow receiveShadow>
        <capsuleGeometry args={[0.21, 1.45, 8, 20]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <Block size={[0.05, 1.7, 0.09]} position={[0, 0, 0]} kind="plastic" color="#ffffff" />
    </group>
  )
}

/** Esquís y bastones apoyados en la pared (montaña y nieve). */
export function Skis({ color = '#ef4444' }: PieceProps) {
  return (
    <group position={[0, 0, -0.12]} rotation={[-0.12, 0, 0]}>
      {[-0.08, 0.08].map((x) => (
        <group key={x}>
          <Block size={[0.08, 1.7, 0.025]} position={[x, 0.85, 0]} kind="plastic" color={color} />
          <Block size={[0.08, 0.12, 0.025]} position={[x, 1.72, 0.04]} rotation={[0.5, 0, 0]} kind="plastic" color={color} />
        </group>
      ))}
      {[-0.2, 0.2].map((x) => (
        <Cyl key={x} r={0.012} h={1.25} position={[x, 0.62, 0.06]} kind="metal" color="#cbd5e1" segments={8} />
      ))}
    </group>
  )
}

/** Guirnalda de banderines con los colores de la bandera del destino, colgada en lo alto de la pared. */
export function Bunting({ color = '#ef4444' }: PieceProps) {
  const colors = useRoomData()?.pennants ?? [color, '#ffffff']
  const n = 9
  const sag = 0.12
  return (
    <group position={[0, 2.32, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n
        const x = (t - 0.5) * 2.5
        const y = -sag * (1 - (2 * t - 1) ** 2)
        return (
          <mesh key={i} position={[x, y - 0.065, 0.03]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <circleGeometry args={[0.13, 3]} />
            <meshStandardMaterial color={colors[i % colors.length]} roughness={0.8} side={DoubleSide} />
          </mesh>
        )
      })}
      <mesh position={[0, 0, 0.03]} rotation={[0, 0, Math.PI]} scale={[1.25, sag, 1]}>
        <torusGeometry args={[1, 0.008, 4, 32, Math.PI]} />
        <meshStandardMaterial color="#6b5b4b" />
      </mesh>
    </group>
  )
}

/** Póster de viaje con el nombre de la ciudad, enmarcado en la pared. */
export function Poster({ color = '#f0603c' }: PieceProps) {
  const city = useRoomData()?.city ?? ''
  const art = useMemo(() => posterTexture(city, color), [city, color])
  useEffect(() => () => art.dispose(), [art])
  return (
    <group position={[0, 1.75, 0]}>
      <Block size={[0.62, 0.84, 0.03]} position={[0, 0, 0]} kind="wood" color="#2b2420" />
      <mesh position={[0, 0, 0.017]}>
        <planeGeometry args={[0.54, 0.76]} />
        <meshStandardMaterial map={art} roughness={0.6} />
      </mesh>
    </group>
  )
}

/** Cartel de viaje retro: sol, colinas en capas y el nombre de la ciudad. */
function posterTexture(city: string, color: string): CanvasTexture {
  const W = 270
  const H = 380
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f6efe2'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = color
  ctx.globalAlpha = 0.25
  ctx.fillRect(14, 14, W - 28, 230)
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(W / 2, 150, 58, 0, Math.PI * 2)
  ctx.fill()
  // Colinas en tres capas del color del póster, cada una más oscura.
  ;[0.55, 0.75, 1].forEach((alpha, i) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = i === 2 ? '#2b2420' : color
    ctx.beginPath()
    ctx.moveTo(14, 244)
    for (let x = 14; x <= W - 14; x += 8) ctx.lineTo(x, 200 + i * 16 + Math.sin(x / (30 + i * 12) + i * 2) * (14 - i * 3))
    ctx.lineTo(W - 14, 244)
    ctx.fill()
  })
  ctx.globalAlpha = 1
  ctx.fillStyle = '#2b2420'
  ctx.textAlign = 'center'
  const name = city.toUpperCase()
  let size = 42
  ctx.font = `700 ${size}px Georgia, "Times New Roman", serif`
  while (ctx.measureText(name).width > W - 36 && size > 16) ctx.font = `700 ${(size -= 2)}px Georgia, "Times New Roman", serif`
  ctx.fillText(name, W / 2, 300)
  ctx.fillStyle = color
  ctx.fillRect(W / 2 - 30, 318, 60, 4)
  return toTexture(canvas)
}
