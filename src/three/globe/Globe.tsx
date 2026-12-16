/**
 * Globo terráqueo con la ruta del viaje: planeta con trama de puntos, halo atmosférico,
 * marcadores pulsantes en origen y destino y un avión que recorre el arco.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { AdditiveBlending, BackSide, type Mesh, Quaternion, type Texture, Vector3 } from 'three'
import type { LatLon } from '../../lib/geo'
import { flightArc, toVec3 } from './geo3d'
import { landTexture } from './landTexture'
import ViewCanvas from '../ViewCanvas'

export interface GlobeProps {
  /** Origen y paradas en orden (el primer punto es el aeropuerto de salida). */
  points: LatLon[]
}

/** Colores de origen y ruta: iguales a sky-400 / yellow-400 de la leyenda de RouteCard. */
const ORIGIN_COLOR = '#38bdf8'
const ROUTE = '#facc15'

/** Halo: esfera trasera con brillo de Fresnel (más intenso en el borde). */
const atmosphere = {
  vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.45,0.68,1.0,1.0) * i; }`,
}

/** Planeta con halo. Por defecto usa la textura de tierra compartida; «Mi mundo» pasa su variante con países resaltados. */
export function Planet({ map }: { map?: Texture }) {
  const land = useMemo(() => map ?? landTexture(), [map])
  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 72, 48]} />
        <meshStandardMaterial map={land} roughness={0.85} metalness={0.05} emissive="#1e1b4b" emissiveIntensity={0.35} />
      </mesh>
      <mesh scale={1.18}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial {...atmosphere} side={BackSide} blending={AdditiveBlending} transparent depthWrite={false} />
      </mesh>
    </>
  )
}

/** Punto de origen/destino con un anillo que late, orientado según la normal de la esfera. */
export function Marker({ at, color }: { at: LatLon; color: string }) {
  const ring = useRef<Mesh>(null)
  const { pos, quat } = useMemo(() => {
    const p = toVec3(at, 1.002)
    return { pos: p, quat: new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), p.clone().normalize()) }
  }, [at])
  useFrame(({ clock }) => {
    if (!ring.current) return
    const t = (clock.elapsedTime % 1.6) / 1.6
    ring.current.scale.setScalar(1 + t * 1.5)
    ;(ring.current.material as { opacity: number }).opacity = 0.8 * (1 - t)
  })
  return (
    <group position={pos} quaternion={quat}>
      <mesh>
        <circleGeometry args={[0.012, 24]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.014, 0.019, 32]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Arcos de vuelo entre puntos consecutivos y un «avión» (punto brillante) que recorre toda la ruta en bucle. */
function Route({ points }: { points: LatLon[] }) {
  const arcs = useMemo(() => points.slice(1).map((p, i) => flightArc(points[i], p).points), [points])
  const path = useMemo(() => arcs.flat(), [arcs])
  const plane = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (!plane.current || path.length < 2) return
    const f = ((clock.elapsedTime * 0.25) / Math.max(arcs.length, 1) % 1) * (path.length - 1)
    const i = Math.floor(f)
    plane.current.position.lerpVectors(path[i], path[Math.min(i + 1, path.length - 1)], f - i)
  })
  return (
    <>
      {arcs.map((arc, i) => <Line key={i} points={arc} color={ROUTE} lineWidth={2.2} transparent opacity={0.9} />)}
      <mesh ref={plane}>
        <sphereGeometry args={[0.011, 12, 8]} />
        <meshBasicMaterial color="#fff7cc" />
      </mesh>
    </>
  )
}

/**
 * Coloca la cámara mirando al centro de la ruta, más lejos cuanto más abierta sea.
 * Solo se ejecuta cuando cambia la ruta; después el usuario puede girar libremente.
 */
function FrameRoute({ points }: GlobeProps) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as { update?: () => void } | null
  const key = points.map((p) => `${p.lat},${p.lon}`).join('|')
  useLayoutEffect(() => {
    const vs = key.split('|').map((k) => { const [lat, lon] = k.split(',').map(Number); return toVec3({ lat, lon }) })
    const mid = vs.reduce((a, v) => a.add(v), toVec3({ lat: 0, lon: 0 }).multiplyScalar(0))
    if (mid.lengthSq() < 1e-6) mid.copy(vs[0])
    mid.normalize()
    const spread = Math.max(...vs.map((v) => v.angleTo(mid)))
    // Ligeramente por debajo del centro para que los arcos no queden pegados al borde superior.
    mid.y -= 0.12
    camera.position.copy(mid.normalize().multiplyScalar(Math.min(2.7 + spread * 2.8, 4)))
    camera.lookAt(0, 0, 0)
    controls?.update?.()
  }, [camera, controls, key])
  return null
}

export default function Globe({ points }: GlobeProps) {
  const [origin, ...stops] = points
  return (
    <ViewCanvas dpr={[1, 2]} camera={{ fov: 38, near: 0.1, far: 20, position: [0, 0, 3] }} gl={{ antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 2, 4]} intensity={1.6} />
      <group>
        <Planet />
        <Marker at={origin} color={ORIGIN_COLOR} />
        {stops.map((p, i) => <Marker key={i} at={p} color={ROUTE} />)}
        {stops.length > 0 && <Route points={points} />}
      </group>
      <FrameRoute points={points} />
      <OrbitControls makeDefault enablePan={false} minDistance={1.6} maxDistance={4.5} rotateSpeed={0.5} zoomSpeed={0.6} />
    </ViewCanvas>
  )
}
