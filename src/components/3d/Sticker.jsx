import { Decal } from '@react-three/drei'

import { useConfiguratorStore } from '../../store/ConfiguratorStore'
import { useDecalTexture, useTextDecalTexture } from '../../hooks/useDecal'

/**
 * ImageSticker — uses a URL/catalog texture
 */
function ImageSticker({ sticker, onPointerDown }) {
  const texture = useDecalTexture(sticker.assetId, sticker.textureUrl)

  return (
    <Decal
      position={sticker.position}
      rotation={sticker.rotation}
      scale={sticker.scale}
      map={texture}
      transparent
      depthTest={false}
      polygonOffset
      polygonOffsetFactor={-10}
      material-side={2} // THREE.DoubleSide
      onPointerDown={onPointerDown}
    />
  )
}

/**
 * TextSticker — renders pet name via canvas texture
 */
function TextSticker({ sticker, onPointerDown }) {
  const texture = useTextDecalTexture(sticker.text ?? '')

  // Text decals are wider than tall — use an array scale [w, h, d]
  const scale = Array.isArray(sticker.scale)
    ? sticker.scale
    : [sticker.scale * 4, sticker.scale, sticker.scale]

  return (
    <Decal
      position={sticker.position}
      rotation={sticker.rotation}
      scale={scale}
      map={texture}
      transparent
      depthTest={false}
      polygonOffset
      polygonOffsetFactor={-10}
      material-side={2} // THREE.DoubleSide
      onPointerDown={onPointerDown}
    />
  )
}

/**
 * Sticker — dispatches to the correct decal renderer based on sticker.type
 */
export function Sticker({ sticker }) {
  const actions = useConfiguratorStore((s) => s.actions)

  const handlePointerDown = (event) => {
    event.stopPropagation()
    actions.startStickerDrag(sticker.id)
  }

  if (sticker.type === 'text') {
    return <TextSticker sticker={sticker} onPointerDown={handlePointerDown} />
  }

  return <ImageSticker sticker={sticker} onPointerDown={handlePointerDown} />
}
