import { useEffect, useMemo, useRef } from 'react'
import { TransformControls, useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { useConfiguratorStore } from '../../store/ConfiguratorStore'

function pickFirstMesh(nodes) {
  return Object.values(nodes).find((node) => node?.isMesh)
}

export function Bowl({ modelUrl, children }) {
  const bowlColor = useConfiguratorStore((s) => s.bowlColor)
  const bowlPosition = useConfiguratorStore((s) => s.bowlPosition)
  const bowlScale = useConfiguratorStore((s) => s.bowlScale)
  const setBowlPosition = useConfiguratorStore((s) => s.actions.setBowlPosition)
  const setBowlDimensions = useConfiguratorStore((s) => s.actions.setBowlDimensions)
  const activeStickerAssetId = useConfiguratorStore((s) => s.activeStickerAssetId)
  const customStickerUrl = useConfiguratorStore((s) => s.customStickerUrl)
  const isPlacingSticker = useConfiguratorStore((s) => s.isPlacingSticker)
  const draggingStickerId = useConfiguratorStore((s) => s.draggingStickerId)
  const stickers = useConfiguratorStore((s) => s.stickers)
  const petName = useConfiguratorStore((s) => s.petName)
  const pendingTextPlacement = useConfiguratorStore((s) => s.pendingTextPlacement)
  const addSticker = useConfiguratorStore((s) => s.actions.addSticker)
  const updateSticker = useConfiguratorStore((s) => s.actions.updateSticker)
  const endStickerDrag = useConfiguratorStore((s) => s.actions.endStickerDrag)
  const clearPendingTextPlacement = useConfiguratorStore(
    (s) => s.actions.clearPendingTextPlacement,
  )
  const setIsPlacingSticker = useConfiguratorStore((s) => s.actions.setIsPlacingSticker)
  const { nodes } = useGLTF(modelUrl)

  const { controls, raycaster, camera, pointer } = useThree()
  const transformRef = useRef(null)
  const bowlSurfaceRef = useRef(null)
  const targetRef = useRef(null)
  const animRef = useRef(null)
  const animT = useRef(0)
  const lastPositionRef = useRef(bowlPosition)

  const fallbackRadiusTop = 0.7
  const fallbackRadiusBottom = 0.9
  const fallbackHeight = 0.35
  const fallbackDimensions = useMemo(
    () => ({
      width: fallbackRadiusBottom * 2,
      height: fallbackHeight,
      depth: fallbackRadiusBottom * 2,
    }),
    [fallbackRadiusBottom, fallbackHeight],
  )

  useFrame((_, delta) => {
    const g = animRef.current
    if (!g) return

    if (animT.current >= 1) return

    animT.current = Math.min(1, animT.current + delta * 3)
    const t = animT.current
    const eased = 1 - Math.pow(1 - t, 3)
    const s = Math.max(0.001, eased)
    g.scale.setScalar(s)
  })

  const targetMesh = nodes?.Bowl ?? pickFirstMesh(nodes)
  const geometry = targetMesh?.geometry

  const originalMaterial = targetMesh?.material

  const material = useMemo(() => {
    if (originalMaterial) {
      const mat = originalMaterial.clone()
      mat.color = new THREE.Color(bowlColor)
      mat.side = THREE.DoubleSide
      return mat
    }
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(bowlColor),
      roughness: 0.6,
      metalness: 0.1,
      side: THREE.DoubleSide,
    })
  }, [bowlColor, originalMaterial])

  const draggingSticker = useMemo(
    () => stickers.find((sticker) => sticker.id === draggingStickerId) ?? null,
    [draggingStickerId, stickers],
  )

  useEffect(() => {
    lastPositionRef.current = bowlPosition
  }, [bowlPosition])

  useEffect(() => {
    animT.current = 0
    if (animRef.current) animRef.current.scale.setScalar(0.001)
  }, [modelUrl])

  useEffect(() => {
    if (!geometry) {
      setBowlDimensions({
        width: fallbackDimensions.width * bowlScale,
        height: fallbackDimensions.height * bowlScale,
        depth: fallbackDimensions.depth * bowlScale,
      })
      return
    }

    const box = new THREE.Box3()
    if (geometry.attributes?.position) {
      box.setFromBufferAttribute(geometry.attributes.position)
    } else {
      if (!targetMesh) return
      box.setFromObject(targetMesh)
    }

    const size = new THREE.Vector3()
    box.getSize(size)

    if (targetMesh?.scale) size.multiply(targetMesh.scale)
    size.multiplyScalar(bowlScale)

    setBowlDimensions({ width: size.x, height: size.y, depth: size.z })
  }, [
    bowlScale,
    geometry,
    fallbackDimensions,
    setBowlDimensions,
    targetMesh?.scale?.x,
    targetMesh?.scale?.y,
    targetMesh?.scale?.z,
  ])

  useEffect(() => {
    const handlePointerUp = () => {
      if (!draggingStickerId) return
      endStickerDrag()
      if (controls && !transformRef.current?.dragging) controls.enabled = true
    }

    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [controls, draggingStickerId, endStickerDrag])

  useEffect(() => {
    if (!pendingTextPlacement?.trim()) return
    if (!bowlSurfaceRef.current) return

    const center = new THREE.Vector2(0, 0)
    raycaster.setFromCamera(center, camera)
    const hits = raycaster.intersectObject(bowlSurfaceRef.current, false)

    let transform = null
    if (hits.length) {
      transform = computeDecalTransform(hits[0], 0)
    }

    if (!transform) {
      transform = {
        position: [0, 0.0, 0.28],
        rotation: [0, 0, 0],
      }
    }

    addSticker({
      type: 'text',
      assetId: 'text',
      text: pendingTextPlacement,
      position: transform.position,
      rotation: transform.rotation,
      scale: 0.20,
    })

    clearPendingTextPlacement()
    setIsPlacingSticker(false)
  }, [
    addSticker,
    bowlSurfaceRef,
    camera,
    clearPendingTextPlacement,
    pendingTextPlacement,
    raycaster,
    setIsPlacingSticker,
  ])

  useEffect(() => {
    if (!controls) return
    if (draggingStickerId) {
      controls.enabled = false
    } else if (!transformRef.current?.dragging) {
      controls.enabled = true
    }
  }, [controls, draggingStickerId])

  useEffect(() => {
    const transform = transformRef.current
    if (!transform) return

    const handleDragging = (event) => {
      if (controls) controls.enabled = !event.value
    }

    const handleObjectChange = () => {
      const obj = targetRef.current
      if (!obj) return

      const next = [obj.position.x, obj.position.y, obj.position.z]
      const prev = lastPositionRef.current
      const changed =
        !prev ||
        prev.length !== 3 ||
        prev.some((v, i) => Math.abs(v - next[i]) > 1e-4)

      if (changed) {
        lastPositionRef.current = next
        setBowlPosition(next)
      }
    }

    transform.addEventListener('dragging-changed', handleDragging)
    transform.addEventListener('objectChange', handleObjectChange)

    return () => {
      transform.removeEventListener('dragging-changed', handleDragging)
      transform.removeEventListener('objectChange', handleObjectChange)
    }
  }, [controls, setBowlPosition])

  const computeDecalTransform = (intersection, twist = 0) => {
    const mesh = bowlSurfaceRef.current
    if (!mesh) return null

    const localPoint = mesh.worldToLocal(intersection.point.clone())
    const normal = intersection.face?.normal?.clone()?.normalize() ??
      new THREE.Vector3(0, 1, 0)

    const baseQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal,
    )

    if (twist) {
      const twistQuat = new THREE.Quaternion().setFromAxisAngle(normal, twist)
      baseQuat.multiply(twistQuat)
    }

    const euler = new THREE.Euler().setFromQuaternion(baseQuat)
    const offsetPoint = localPoint.add(normal.clone().multiplyScalar(0.001))

    return {
      position: [offsetPoint.x, offsetPoint.y, offsetPoint.z],
      rotation: [euler.x, euler.y, euler.z],
    }
  }

  useFrame(() => {
    if (!draggingStickerId || !draggingSticker) return
    if (!bowlSurfaceRef.current) return

    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObject(bowlSurfaceRef.current, false)
    if (!hits.length) return

    const transform = computeDecalTransform(
      hits[0],
      draggingSticker.rotation?.[2] ?? 0,
    )

    if (!transform) return
    updateSticker(draggingStickerId, transform)
  })

  const handleBowlPointerDown = (event) => {
    if (!isPlacingSticker || !activeStickerAssetId) return
    if (activeStickerAssetId === 'custom' && !customStickerUrl) return
    if (activeStickerAssetId === 'text' && !petName.trim()) return

    event.stopPropagation()
    const transform = computeDecalTransform(event, 0)
    if (!transform) return

    if (activeStickerAssetId === 'text') {
      addSticker({
        type: 'text',
        assetId: 'text',
        text: petName,
        position: transform.position,
        rotation: transform.rotation,
        scale: 0.20,
      })
    } else {
      addSticker({
        type: 'image',
        assetId: activeStickerAssetId,
        textureUrl: activeStickerAssetId === 'custom' ? customStickerUrl : undefined,
        position: transform.position,
        rotation: transform.rotation,
        scale: 0.18,
      })
    }
  }

  const content = geometry ? (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <group ref={animRef} scale={0.001}>
        <mesh
          ref={bowlSurfaceRef}
          castShadow
          receiveShadow
          geometry={geometry}
          material={material}
          onPointerDown={handleBowlPointerDown}
        >
          {children}
        </mesh>
      </group>
    </group>
  ) : (
    <group ref={animRef} scale={0.001}>
      <mesh
        ref={bowlSurfaceRef}
        castShadow
        receiveShadow
        material={material}
        onPointerDown={handleBowlPointerDown}
      >
        <cylinderGeometry
          args={[fallbackRadiusTop, fallbackRadiusBottom, fallbackHeight, 32, 1, true]}
        />
        {children}
      </mesh>
      <mesh
        receiveShadow
        material={material}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -fallbackHeight / 2, 0]}
      >
        <circleGeometry args={[fallbackRadiusBottom, 32]} />
      </mesh>
    </group>
  )

  return (
    <TransformControls
      ref={transformRef}
      mode="translate"
      size={0.75}
      enabled={!draggingStickerId && !isPlacingSticker}
    >
      <group ref={targetRef} position={bowlPosition} scale={[bowlScale, bowlScale, bowlScale]}>
        {content}
      </group>
    </TransformControls>
  )
}
