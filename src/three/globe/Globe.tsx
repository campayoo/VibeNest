/**
 * Globo terráqueo con la ruta del viaje: la Tierra ilustrada con atmósfera,
 * marcadores pulsantes en origen y destino y un avión que recorre el arco.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, useTexture } from '@react-three/drei'
import { AdditiveBlending, BackSide, type DirectionalLight, type Mesh, Quaternion, SRGBColorSpace, type Texture, Vector3 } from 'three'
import type { LatLon } from '../../lib/geo'
import { flightArc, toVec3 } from './geo3d'
import ViewCanvas from '../ViewCanvas'

export interface GlobeProps {
  /** Origen y paradas en orden (el primer punto es el aeropuerto de salida). */
  points: LatLon[]
}

/** Colores de origen y ruta: iguales a sky-400 / yellow-400 de la leyenda de RouteCard. */
const ORIGIN_COLOR = '#38bdf8'
const ROUTE = '#facc15'

/**
 * Archivos de la Tierra (public/globe): mapa ilustrado estilo atlas (scripts/gen-earth.py, a partir de la
 * foto NASA Blue Marble, dominio público) y máscara de mar para el brillo del agua.
 */
const FILES = ['globe/earth.jpg', 'globe/earth-hd.jpg', 'globe/water.jpg'].map((f) => import.meta.env.BASE_URL + f)

const VERT = `varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`
/**
 * Halo fuera del planeta (esfera trasera de radio 1.14): máximo pegado al borde de la Tierra (donde la normal
 * forma ~61° con la vista, cos ≈ 0.48) y se apaga del todo en el borde exterior, sin dejar un anillo marcado.
 */
const HALO = { vertexShader: VERT, fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float i = pow(clamp(-dot(vN, vV) / 0.48, 0.0, 1.0), 3.0); gl_FragColor = vec4(0.38,0.62,1.0,1.0) * i * 0.45; }` }
/** Bruma azul sobre el borde del disco (esfera delantera), como en las fotos desde el espacio. */
const HAZE = { vertexShader: VERT, fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - max(dot(vN, vV), 0.0); gl_FragColor = vec4(0.45,0.7,1.0,1.0) * pow(f, 4.0) * 0.4; }` }

/** Sol que acompaña a la cámara (algo a la derecha y arriba): la cara que miras siempre está iluminada y el borde se sombrea un poco. */
function Sun() {
  const light = useRef<DirectionalLight>(null)
  useFrame(({ camera }) => {
    if (!light.current) return
    light.current.position.copy(camera.position).applyAxisAngle(Y_AXIS, 0.4)
    light.current.position.y += 0.9
  })
  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight ref={light} intensity={1.5} />
    </>
  )
}
const Y_AXIS = new Vector3(0, 1, 0)

/**
 * La Tierra ilustrada, con un brillo suave del sol solo en el mar y atmósfera.
 * `overlay` es una capa transparente encima (fronteras y banderas en «Mi mundo»). En pantallas grandes se usa
 * el mapa en alta resolución (para poder acercarse); en móvil, el ligero.
 */
export function Planet({ overlay }: { overlay?: Texture }) {
  const hd = useThree((s) => Math.max(s.size.width, s.size.height) * s.viewport.dpr >= 900)
  // El mapa es color (sRGB); la máscara de mar es un dato lineal y se deja como viene.
  const [day, water] = useTexture([hd ? FILES[1] : FILES[0], FILES[2]], ([photo]) => {
    photo.colorSpace = SRGBColorSpace
    photo.anisotropy = 8
  })
  return (
    <>
      <Sun />
      <mesh>
        <sphereGeometry args={[1, 96, 64]} />
        <meshPhongMaterial map={day} specularMap={water} specular="#2c3a48" shininess={14} />
      </mesh>
      {overlay && (
        <mesh scale={1.002}>
          <sphereGeometry args={[1, 96, 64]} />
          <meshLambertMaterial map={overlay} transparent depthWrite={false} />
        </mesh>
      )}
      <mesh scale={1.008}>
        <sphereGeometry args={[1, 64, 48]} />
        <shaderMaterial {...HAZE} blending={AdditiveBlending} transparent depthWrite={false} />
      </mesh>
      <mesh scale={1.14}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial {...HALO} side={BackSide} blending={AdditiveBlending} transparent depthWrite={false} />
      </mesh>
    </>
  )
}

/**
 * Ajusta los controles a la distancia: de cerca el globo gira y se acerca más despacio (si no, un gesto
 * pequeño te manda al otro lado del mundo), y el giro automático casi se para para poder mirar con calma.
 */
export function ZoomFeel() {
  useFrame(({ camera, controls }) => {
    const c = controls as unknown as { rotateSpeed: number; zoomSpeed: number; autoRotateSpeed: number } | null
    if (!c) return
    const near = Math.min(Math.max((camera.position.length() - 1) / 2.4, 0.06), 1)
    c.rotateSpeed = 0.5 * near
    c.zoomSpeed = 0.35 + 0.35 * near
    c.autoRotateSpeed = 0.35 * near
  })
  return null
}

/** Punto de origen/destino con un anillo que late, orientado según la normal de la esfera. */
export function Marker({ at, color }: { at: LatLon; color: string }) {
  const ring = useRef<Mesh>(null)
  const { pos, quat } = useMemo(() => {
    const p = toVec3(at, 1.006)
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

/** Ciudad visitada: punto blanco con borde oscuro, pegado al suelo (no late, para que veinte ciudades no mareen). */
export function CityDot({ at }: { at: LatLon }) {
  const { pos, quat } = useMemo(() => {
    const p = toVec3(at, 1.006)
    return { pos: p, quat: new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), p.clone().normalize()) }
  }, [at])
  return (
    <group position={pos} quaternion={quat}>
      <mesh>
        <circleGeometry args={[0.0085, 20]} />
        <meshBasicMaterial color="#1f2937" />
      </mesh>
      <mesh position-z={0.0005}>
        <circleGeometry args={[0.0058, 20]} />
        <meshBasicMaterial color="#ffffff" />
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
      <group>
        <Planet />
        <Marker at={origin} color={ORIGIN_COLOR} />
        {stops.map((p, i) => <Marker key={i} at={p} color={ROUTE} />)}
        {stops.length > 0 && <Route points={points} />}
      </group>
      <FrameRoute points={points} />
      <OrbitControls makeDefault enablePan={false} minDistance={1.2} maxDistance={4.5} />
      <ZoomFeel />
    </ViewCanvas>
  )
}
