/**
 * Globo de «Mi mundo»: la Tierra real con tus países pintados con su bandera y un punto en cada ciudad.
 * Gira solo despacio y se puede mover con el dedo o el ratón. Al marcar un país nuevo, el globo
 * vuela hasta él para que lo veas encenderse.
 */
import { useEffect, useRef, useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import type { Texture } from 'three'
import { Vector3 } from 'three'
import type { LatLon } from '../../lib/geo'
import { countryCenter } from './countryShapes'
import { flagOverlay } from './flagOverlay'
import { CityDot, Marker, Planet } from './Globe'
import { toVec3 } from './geo3d'
import ViewCanvas from '../ViewCanvas'

export interface WorldGlobeProps {
  /** Países visitados: [ISO alfa-2, id numérico ISO]. */
  countries: ReadonlyArray<readonly [code: string, id: string]>
  /** Ciudades visitadas con coordenadas (un punto en cada una). */
  cities: readonly LatLon[]
  /** Color de resaltado (acento del tema). */
  color: string
  /** País al que mirar (el último que has marcado). */
  focus?: string
}

/** Vista inicial sobre Europa y el Atlántico, donde vive la mayoría de usuarios. */
const START = toVec3({ lat: 32, lon: -8 }).multiplyScalar(3.6).toArray()
/** Duración del vuelo hacia un país y pausa del giro automático después (s). */
const FLY = 1.4
const REST = 5

/** Gira la cámara (sin cambiar la distancia) hasta tener delante el país `focus` cuando cambia. */
function FlyTo({ focus }: { focus?: string }) {
  const camera = useThree((s) => s.camera)
  const fly = useRef<{ from: Vector3; to: Vector3; t: number } | null>(null)
  const first = useRef(true)
  useEffect(() => {
    const c = focus ? countryCenter(focus) : undefined
    if (!c) return
    // Algo por encima del país, para verlo con el hemisferio de fondo y no justo en el borde.
    const to = toVec3({ lat: Math.max(-60, Math.min(60, c.lat - 8)), lon: c.lon }).normalize()
    if (first.current) {
      // Al abrir la página se empieza ya mirando a tu último país, sin animación.
      first.current = false
      camera.position.copy(to.multiplyScalar(camera.position.length()))
      return
    }
    fly.current = { from: camera.position.clone().normalize(), to, t: 0 }
  }, [focus, camera])
  // Cámara y controles se leen del estado de R3F en cada fotograma (así se mueven sin re-render).
  useFrame((state, dt) => {
    const f = fly.current
    const controls = state.controls as unknown as { autoRotate: boolean; update: () => void } | null
    if (!f || !controls) return
    const cam = state.camera
    f.t += dt
    const k = Math.min(f.t / FLY, 1)
    const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2 // easeInOutCubic
    const r = cam.position.length()
    cam.position.copy(f.from.clone().lerp(f.to, e).normalize().multiplyScalar(r))
    controls.autoRotate = f.t > FLY + REST
    controls.update()
    if (f.t > FLY + REST) fly.current = null
  })
  return null
}

export default function WorldGlobe({ countries, cities, color, focus }: WorldGlobeProps) {
  // La capa de banderas se monta en segundo plano (descarga solo las banderas que hacen falta).
  const [overlay, setOverlay] = useState<Texture>()
  useEffect(() => {
    let live = true
    void flagOverlay(countries, color).then((t) => live && setOverlay(t))
    return () => { live = false }
  }, [countries, color])
  const pin = focus ? countryCenter(focus) : undefined
  return (
    <ViewCanvas dpr={[1, 2]} camera={{ fov: 38, near: 0.1, far: 20, position: START }} gl={{ antialias: true }}>
      <Planet overlay={overlay} />
      {cities.map((c, i) => <CityDot key={i} at={c} />)}
      {pin && !cities.length && <Marker at={pin} color={color} />}
      <FlyTo focus={focus} />
      <OrbitControls makeDefault autoRotate autoRotateSpeed={0.35} enablePan={false} minDistance={1.5} maxDistance={4.2} rotateSpeed={0.5} zoomSpeed={0.6} />
    </ViewCanvas>
  )
}
