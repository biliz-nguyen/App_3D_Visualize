import { OrbitControls } from '@react-three/drei'

export function Stage({ children, gridColor, shadowOpacity = 0.25 }) {
  return (
    <>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={1}
        maxDistance={20}
        maxPolarAngle={Math.PI * 0.48}
      />

      <group position={[0, 0, 0]}>{children}</group>

      <gridHelper
        args={[10, 20, gridColor ?? '#ffffff', gridColor ?? '#ffffff']}
        position={[0, -0.179, 0]}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.18, 0]}
        receiveShadow
      >
        <planeGeometry args={[10, 10]} />
        <shadowMaterial transparent opacity={shadowOpacity} />
      </mesh>
    </>
  )
}
