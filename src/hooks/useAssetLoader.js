import { useEffect } from 'react'
import { useGLTF, useTexture } from '@react-three/drei'

import { ASSET_CATALOG } from '../assets/catalog'

export function useAssetLoader() {
  useEffect(() => {
    for (const bowl of ASSET_CATALOG.bowls) {
      if (bowl?.glbUrl) useGLTF.preload(bowl.glbUrl)
    }

    for (const sticker of ASSET_CATALOG.stickers) {
      if (sticker?.textureUrl) useTexture.preload(sticker.textureUrl)
    }
  }, [])
}
