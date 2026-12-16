/**
 * Escenario 3D común: lienzo, cámara isométrica, iluminación realista y controles.
 * Todo lo que se pinte en VibeNest (vista previa, estudio, sala) se monta dentro.
 */
import { useState, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, OrbitControls, OrthographicCamera, PerformanceMonitor, SoftShadows } from '@react-three/drei'
import { ACESFilmicToneMapping } from 'three'
import ViewCanvas from './ViewCanvas'

interface StageProps {
  children: ReactNode
  /** Lado aproximado de lo que debe caber en pantalla (m). */
  fit?: number
  /** Gira lentamente la cámara (vista previa de la landing). */
  autoRotate?: boolean
  /** Altura (m) del punto al que mira la cámara: más alto si la casa tiene tejado o algo que asoma arriba. */
  lookY?: number
}

/** Cámara ortográfica isométrica cuyo zoom se ajusta al lienzo para que la habitación siempre quepa. */
function FitCamera({ fit, lookY }: { fit: number; lookY: number }) {
  const size = useThree((s) => s.size)
  return (
    <OrthographicCamera makeDefault position={[10, 9 + lookY, 10]} near={0.1} far={60}
      zoom={Math.min(size.width, size.height) / (fit * 1.45)} />
  )
}

/** Luz del entorno generada con paneles (sin descargar HDR): reflejos y relleno suaves. */
function StudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={2.2} color="#fff4e6" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#dbe7ff" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#ffe2c4" position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
    </Environment>
  )
}

export default function Stage({ children, fit = 6, autoRotate = false, lookY = 0 }: StageProps) {
  // Si el dispositivo va justo de FPS, bajamos la resolución y las sombras suaves.
  const [degraded, setDegraded] = useState(false)
  return (
    <ViewCanvas
      shadows="percentage"
      dpr={[1, degraded ? 1.25 : 2]}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <PerformanceMonitor onDecline={() => setDegraded(true)} />
      <AdaptiveDpr pixelated={false} />
      {!degraded && <SoftShadows size={18} samples={10} focus={0.6} />}
      <FitCamera fit={fit} lookY={lookY} />

      <StudioEnvironment />
      <hemisphereLight args={['#fff7ed', '#3b2f4a', 0.35]} />
      {/* Sol entrando por la ventana: luz principal con sombras */}
      <directionalLight
        position={[-4, 9, 6]}
        intensity={2.2}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />

      {children}

      <OrbitControls
        makeDefault
        target={[0, lookY, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
        enableZoom={!autoRotate}
        minZoom={20}
        maxZoom={250}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.6}
        minAzimuthAngle={autoRotate ? -Infinity : -Math.PI / 16}
        maxAzimuthAngle={autoRotate ? Infinity : Math.PI / 2 + Math.PI / 16}
      />
    </ViewCanvas>
  )
}
