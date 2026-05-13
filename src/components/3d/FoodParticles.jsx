import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function FoodParticles({ count = 80 }) {
  const meshRef = useRef(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo(() => {
    return Array.from({ length: count }, () => ({
      r: 0.18 + Math.random() * 0.22,
      a: Math.random() * Math.PI * 2,
      y: Math.random() * 0.12,
      s: 0.8 + Math.random() * 1.4,
    }))
  }, [count])

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return

    const t = clock.getElapsedTime()
    for (let i = 0; i < seeds.length; i++) {
      const { r, a, y, s } = seeds[i]
      dummy.position.set(Math.cos(a) * r, y + Math.sin(t * s + a) * 0.01, Math.sin(a) * r)
      dummy.rotation.set(0, t * 0.15 + a, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} position={[0, 0.12, 0]}>
      <sphereGeometry args={[0.02, 10, 10]} />
      <meshStandardMaterial roughness={0.9} metalness={0.0} />
    </instancedMesh>
  )
}
