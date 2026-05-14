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
    { id: 'black', name: 'Black', value: '#0f0f10' },
    { id: 'white', name: 'White', value: '#f5f5f5' },
    { id: 'silver', name: 'Silver', value: '#bfc3c7' },
    { id: 'blue', name: 'Deep Blue', value: '#0f2a5f' },
    { id: 'red', name: 'Red', value: '#b91c1c' },
    { id: 'gold', name: 'Gold', value: '#d4af37' },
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
