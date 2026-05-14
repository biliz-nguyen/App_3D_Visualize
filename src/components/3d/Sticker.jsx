import { Decal } from '@react-three/drei'
import * as THREE from 'three'

import { useConfiguratorStore } from '../../store/ConfiguratorStore'
import { useDecalTexture, useTextDecalTexture } from '../../hooks/useDecal'

/**
 * ImageSticker — uses a URL/catalog texture
 */
function ImageSticker({ sticker, index, onPointerDown }) {
  const texture = useDecalTexture(sticker.assetId, sticker.textureUrl)

  return (
    <Decal
      position={sticker.position}
      rotation={sticker.rotation}
      scale={sticker.scale}
      map={texture}
      transparent
      renderOrder={index}
      material-transparent
      material-alphaTest={0.5}
      depthTest={true}
      material-depthWrite={false}
      material-polygonOffset={true}
      material-polygonOffsetFactor={-10}
      material-polygonOffsetUnits={-10 - (index || 0)}
      material-side={2} // THREE.DoubleSide
      onPointerDown={onPointerDown}
    />
  )
}

/**
 * TextSticker — renders pet name via canvas texture
 */
function TextSticker({ sticker, index, onPointerDown }) {
  const texture = useTextDecalTexture(sticker.text ?? '')

  // Text decals are wider than tall — use an array scale [w, h, d]
  const scale = Array.isArray(sticker.scale)
    ? sticker.scale
    : [sticker.scale * 4.0, sticker.scale * 1.0, sticker.scale]

  return (
    <Decal
      position={sticker.position}
      rotation={sticker.rotation}
      scale={scale}
      map={texture}
      transparent
      renderOrder={index}
      material-transparent
      material-opacity={1.0}
      material-blending={THREE.MultiplyBlending}
      depthTest={true}
      material-depthWrite={false}
      material-polygonOffset={true}
      material-polygonOffsetFactor={-10}
      material-polygonOffsetUnits={-10 - (index || 0)}
      material-side={2} // THREE.DoubleSide
      onPointerDown={onPointerDown}
    />
  )
}

/**
 * Sticker — dispatches to the correct decal renderer based on sticker.type
 */
export function Sticker({ sticker, index }) {
  const actions = useConfiguratorStore((s) => s.actions)

  const handlePointerDown = (event) => {
    event.stopPropagation()
    actions.startStickerDrag(sticker.id)
  }

  if (sticker.type === 'text') {
    return <TextSticker sticker={sticker} index={index} onPointerDown={handlePointerDown} />
  }

  return <ImageSticker sticker={sticker} index={index} onPointerDown={handlePointerDown} />
}
