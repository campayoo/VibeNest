import { Canvas } from '@react-three/fiber'
import { OrbitControls, RoundedBox } from '@react-three/drei'

/** Habitación isométrica low-poly de muestra para la landing (Sprint 1). */
function Room() {
  return (
    <group position={[0, -0.6, 0]}>
      {/* Suelo y paredes */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[4, 0.1, 4]} />
        <meshStandardMaterial color="#e9e3f7" />
      </mesh>
      <mesh position={[0, 1.2, -2.05]} receiveShadow>
        <boxGeometry args={[4, 2.5, 0.1]} />
        <meshStandardMaterial color="#c4b5fd" />
      </mesh>
      <mesh position={[-2.05, 1.2, 0]} receiveShadow>
        <boxGeometry args={[0.1, 2.5, 4.2]} />
        <meshStandardMaterial color="#a78bfa" />
      </mesh>

      {/* Cama */}
      <group position={[-1.1, 0, -0.9]}>
        <RoundedBox args={[1.4, 0.35, 2]} radius={0.06} position={[0, 0.2, 0]} castShadow>
          <meshStandardMaterial color="#334155" />
        </RoundedBox>
        <RoundedBox args={[1.3, 0.18, 1.5]} radius={0.06} position={[0, 0.45, 0.2]} castShadow>
          <meshStandardMaterial color="#f8fafc" />
        </RoundedBox>
        <RoundedBox args={[1.1, 0.14, 0.4]} radius={0.06} position={[0, 0.48, -0.75]} castShadow>
          <meshStandardMaterial color="#fda4af" />
        </RoundedBox>
      </group>

      {/* Escritorio */}
      <group position={[1.1, 0, -1.55]}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <boxGeometry args={[1.4, 0.08, 0.7]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        {[-0.62, 0.62].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]} castShadow>
            <boxGeometry args={[0.08, 0.75, 0.6]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
        ))}
        <mesh position={[0, 1.05, -0.15]} castShadow>
          <boxGeometry args={[0.6, 0.38, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Maleta */}
      <RoundedBox args={[0.5, 0.7, 0.28]} radius={0.05} position={[1.3, 0.35, 0.6]} castShadow>
        <meshStandardMaterial color="#10b981" />
      </RoundedBox>

      {/* Planta */}
      <group position={[1.55, 0, 1.4]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.4, 8]} />
          <meshStandardMaterial color="#fb923c" />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <icosahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#22c55e" flatShading />
        </mesh>
      </group>

      {/* Alfombra */}
      <mesh position={[0.2, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.9, 6]} />
        <meshStandardMaterial color="#fde68a" />
      </mesh>
    </group>
  )
}

export default function RoomPreview() {
  return (
    <Canvas
      shadows="percentage"
      orthographic
      dpr={[1, 2]}
      camera={{ position: [6, 5.5, 6], zoom: 70, near: 0.1, far: 100 }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <Room />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.8}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 3}
        enableDamping
      />
    </Canvas>
  )
}
