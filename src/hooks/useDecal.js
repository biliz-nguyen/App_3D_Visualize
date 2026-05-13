import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'

import { getStickerAssetById } from '../assets/catalog'

const FALLBACK_TEXTURE_DATA_URL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2" />'

export function useDecalTexture(stickerAssetId, overrideUrl) {
  const textureUrl = useMemo(() => {
    if (overrideUrl) return overrideUrl
    const asset = getStickerAssetById(stickerAssetId)
    return asset?.textureUrl ?? FALLBACK_TEXTURE_DATA_URL
  }, [overrideUrl, stickerAssetId])

  return useTexture(textureUrl)
}
