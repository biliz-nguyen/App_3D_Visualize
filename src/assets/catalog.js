import placeholderBowlUrl from './models/dog_bowl.glb?url'

import pawStickerUrl from './stickers/paw.svg?url'
import boneStickerUrl from './stickers/bone.svg?url'
import leafStickerUrl from './stickers/leaf.png?url'
import purplePawStickerUrl from './stickers/purple paw.png?url'

export const ASSET_CATALOG = {
  bowls: [
    {
      id: 'classic',
      name: 'Classic',
      glbUrl: placeholderBowlUrl,
    },
    {
      id: 'deep',
      name: 'Deep',
      glbUrl: placeholderBowlUrl,
    },
    {
      id: 'elevated',
      name: 'Elevated',
      glbUrl: placeholderBowlUrl,
    },
  ],
  stickers: [
    {
      id: 'paw',
      name: 'Paw 🐾',
      textureUrl: pawStickerUrl,
    },
    {
      id: 'bone',
      name: 'Bone 🦴',
      textureUrl: boneStickerUrl,
    },
    {
      id: 'leaf',
      name: 'Leaf 🍃',
      textureUrl: leafStickerUrl,
    },
    {
      id: 'purple-paw',
      name: 'Purple Paw',
      textureUrl: purplePawStickerUrl,
    },
  ],
  colors: [
    { id: 'cream', name: 'Cream', value: '#f8fafc' },
    { id: 'slate', name: 'Slate', value: '#94a3b8' },
    { id: 'sky', name: 'Sky', value: '#38bdf8' },
    { id: 'rose', name: 'Rose', value: '#fb7185' },
    { id: 'lime', name: 'Lime', value: '#a3e635' },
  ],
}

export function getBowlAssetById(id) {
  return ASSET_CATALOG.bowls.find((bowl) => bowl.id === id) ?? ASSET_CATALOG.bowls[0]
}

export function getStickerAssetById(id) {
  return (
    ASSET_CATALOG.stickers.find((sticker) => sticker.id === id) ??
    ASSET_CATALOG.stickers[0]
  )
}
