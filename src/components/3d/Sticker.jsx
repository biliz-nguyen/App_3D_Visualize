import { Decal } from '@react-three/drei'

import { useConfiguratorStore } from '../../store/ConfiguratorStore'
import { useDecalTexture } from '../../hooks/useDecal'

export function Sticker({ sticker }) {
  const texture = useDecalTexture(sticker.assetId, sticker.textureUrl)
  const actions = useConfiguratorStore((s) => s.actions)

  const handlePointerDown = (event) => {
    event.stopPropagation()
    actions.startStickerDrag(sticker.id)
  }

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
      onPointerDown={handlePointerDown}
    />
  )
}
