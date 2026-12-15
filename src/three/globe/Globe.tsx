/**
 * Globo terráqueo con la ruta del viaje: planeta con trama de puntos, halo atmosférico,
 * marcadores pulsantes en origen y destino y un avión que recorre el arco.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { AdditiveBlending, BackSide, type Mesh, Quaternion, Vector3 } from 'three'
import type { LatLon } from '../../lib/geo'
import { flightArc, toVec3 } from './geo3d'
import { landTexture } from './landTexture'

export interface GlobeProps {
  from: LatLon
  to?: LatLon
}

/** Colores de origen y ruta: iguales a sky-400 / yellow-400 de la leyenda de RouteCard. */
const ORIGIN_COLOR = '#38bdf8'
const ROUTE = '#facc15'

/** Halo: esfera trasera con brillo de Fresnel (más intenso en el borde). */
const atmosphere = {
  vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.55,0.45,1.0,1.0) * i; }`,
}

function Planet() {
  const map = useMemo(() => landTexture(), [])
  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 72, 48]} />
        <meshStandardMaterial map={map} roughness={0.85} metalness={0.05} emissive="#1e1b4b" emissiveIntensity={0.35} />
      </mesh>
      <mesh scale={1.18}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial {...atmosphere} side={BackSide} blending={AdditiveBlending} transparent depthWrite={false} />
      </mesh>
    </>
  )
}

/** Punto de origen/destino con un anillo que late, orientado según la normal de la esfera. */
function Marker({ at, color }: { at: LatLon; color: string }) {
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

/** Arco del vuelo y un «avión» (punto brillante) que lo recorre en bucle. */
function Route({ from, to }: { from: LatLon; to: LatLon }) {
  const { points } = useMemo(() => flightArc(from, to), [from, to])
  const plane = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (!plane.current) return
    const f = ((clock.elapsedTime * 0.25) % 1) * (points.length - 1)
    const i = Math.floor(f)
    plane.current.position.lerpVectors(points[i], points[Math.min(i + 1, points.length - 1)], f - i)
  })
  return (
    <>
      <Line points={points} color={ROUTE} lineWidth={2.2} transparent opacity={0.9} />
      <mesh ref={plane}>
        <sphereGeometry args={[0.011, 12, 8]} />
        <meshBasicMaterial color="#fff7cc" />
      </mesh>
    </>
  )
}

/**
 * Coloca la cámara mirando al punto medio del trayecto, más cerca en rutas cortas.
 * Solo se ejecuta cuando cambia la ruta; después el usuario puede girar libremente.
 */
function FrameRoute({ from, to }: GlobeProps) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as { update?: () => void } | null
  const [aLat, aLon, bLat, bLon] = [from.lat, from.lon, to?.lat ?? from.lat, to?.lon ?? from.lon]
  useLayoutEffect(() => {
    const a = toVec3({ lat: aLat, lon: aLon })
    const b = toVec3({ lat: bLat, lon: bLon })
    const mid = a.clone().add(b)
    if (mid.lengthSq() < 1e-6) mid.copy(a)
    // Ligeramente por debajo del punto medio para que el arco no quede pegado al borde superior.
    mid.normalize().y -= 0.12
    camera.position.copy(mid.normalize().multiplyScalar(Math.min(2.7 + a.angleTo(b) * 1.4, 4)))
    camera.lookAt(0, 0, 0)
    controls?.update?.()
  }, [camera, controls, aLat, aLon, bLat, bLon])
  return null
}

export default function Globe({ from, to }: GlobeProps) {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 38, near: 0.1, far: 20, position: [0, 0, 3] }} gl={{ antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 2, 4]} intensity={1.6} />
      <group>
        <Planet />
        <Marker at={from} color={ORIGIN_COLOR} />
        {to && (
          <>
            <Marker at={to} color={ROUTE} />
            <Route from={from} to={to} />
          </>
        )}
      </group>
      <FrameRoute from={from} to={to} />
      <OrbitControls makeDefault enablePan={false} minDistance={1.6} maxDistance={4.5} rotateSpeed={0.5} zoomSpeed={0.6} />
    </Canvas>
  )
}
