import { createContext, useContext, useRef, createElement } from 'react'
import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'

import { ASSET_CATALOG } from '../assets/catalog'

const ConfiguratorStoreContext = createContext(null)

function createStickerId() {
  return globalThis.crypto?.randomUUID?.() ?? `sticker_${Date.now()}_${Math.random()}`
}

function createDefaultState() {
  const defaultBowlModelId = ASSET_CATALOG.bowls[0]?.id ?? 'classic'
  const defaultBowlColor = ASSET_CATALOG.colors[0]?.value ?? '#f8fafc'
  const defaultStickerAssetId = null

  return {
    theme: 'dark',

    isBowlSpawned: false,
    bowlUrl: null,
    bowlPosition: [0, 0, 0],
    bowlScale: 1,
    bowlDimensions: null,

    bowlModelId: defaultBowlModelId,
    bowlColor: defaultBowlColor,
    bowlTextureId: null,

    customStickerUrl: null,
    activeStickerAssetId: defaultStickerAssetId,
    isPlacingSticker: false,
    selectedStickerId: null,
    draggingStickerId: null,

    // Unified decal objects array: both image and text decals live here
    stickers: [],

    // Pet name text for text-based decal
    petName: '',

    pendingTextPlacement: null,

    foodSimEnabled: false,
  }
}

export function createConfiguratorStore(initialState = {}) {
  const baseState = createDefaultState()

  return createStore((set, get) => ({
    ...baseState,
    ...initialState,

    actions: {
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      spawnBowl: () => set({ isBowlSpawned: true }),
      removeBowl: () => {
        const state = get()
        if (state.bowlUrl) URL.revokeObjectURL(state.bowlUrl)
        set({
          isBowlSpawned: false,
          bowlUrl: null,
          bowlDimensions: null,
        })
      },
      setBowlUrl: (url) => {
        const state = get()
        if (state.bowlUrl) URL.revokeObjectURL(state.bowlUrl)
        set({ bowlUrl: url, isBowlSpawned: true })
      },
      setBowlPresetId: (bowlModelId) => {
        const state = get()
        if (state.bowlUrl) URL.revokeObjectURL(state.bowlUrl)
        set({ bowlModelId, bowlUrl: null, isBowlSpawned: true })
      },
      setBowlPosition: (bowlPosition) => set({ bowlPosition }),
      setBowlScale: (bowlScale) => set({ bowlScale }),
      setBowlDimensions: (bowlDimensions) => set({ bowlDimensions }),

      setCustomStickerUrl: (url) => {
        const state = get()
        if (state.customStickerUrl) URL.revokeObjectURL(state.customStickerUrl)
        set({
          customStickerUrl: url,
          activeStickerAssetId: 'custom',
          isPlacingSticker: true,
        })
      },

      setBowlModelId: (bowlModelId) => set({ bowlModelId }),
      setBowlColor: (bowlColor) => set({ bowlColor }),
      setBowlTextureId: (bowlTextureId) => set({ bowlTextureId }),

      setPetName: (petName) => set({ petName }),
      requestTextPlacement: (text) =>
        set({ pendingTextPlacement: text, isPlacingSticker: false }),
      clearPendingTextPlacement: () => set({ pendingTextPlacement: null }),

      setActiveStickerAssetId: (activeStickerAssetId) =>
        set({ activeStickerAssetId, isPlacingSticker: true, selectedStickerId: null }),
      setIsPlacingSticker: (isPlacingSticker) => set({ isPlacingSticker }),
      setSelectedStickerId: (selectedStickerId) => set({ selectedStickerId }),
      startStickerDrag: (draggingStickerId) =>
        set({ draggingStickerId, isPlacingSticker: false, selectedStickerId: draggingStickerId }),
      endStickerDrag: () => set({ draggingStickerId: null }),

      /**
       * addSticker — creates a unified Decal Object.
       *
       * For image decals (type: 'image' or undefined):
       *   { assetId, textureUrl?, position, rotation, scale }
       *
       * For text decals (type: 'text'):
       *   { assetId: 'text', text, position, rotation, scale }
       */
      addSticker: (partialSticker = {}) => {
        const state = get()
        const assetId = partialSticker.assetId ?? state.activeStickerAssetId
        if (!assetId) return

        // Guard: text decal requires non-empty text
        if (assetId === 'text' && !partialSticker.text?.trim()) return

        // Guard: custom image decal requires a texture URL
        if (assetId === 'custom' && !state.customStickerUrl && !partialSticker.textureUrl) return

        const index = state.stickers.length
        const type = partialSticker.type ?? (assetId === 'text' ? 'text' : 'image')

        const textureUrl =
          partialSticker.textureUrl ??
          (assetId === 'custom' ? state.customStickerUrl : undefined)

        const sticker = {
          id: partialSticker.id ?? createStickerId(),
          type,
          assetId,
          textureUrl: type === 'image' ? textureUrl : undefined,
          text: type === 'text' ? (partialSticker.text ?? '') : undefined,
          position: partialSticker.position ?? [0, 0.05 + index * 0.005, 0.22],
          rotation: partialSticker.rotation ?? [0, 0, 0],
          scale: partialSticker.scale ?? 0.18,
        }

        set({
          stickers: [...state.stickers, sticker],
          selectedStickerId: sticker.id,
        })

        return sticker.id
      },

      updateSticker: (id, patch) =>
        set((state) => ({
          stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),

      removeSticker: (id) =>
        set((state) => ({
          stickers: state.stickers.filter((s) => s.id !== id),
          selectedStickerId: state.selectedStickerId === id ? null : state.selectedStickerId,
          draggingStickerId: state.draggingStickerId === id ? null : state.draggingStickerId,
        })),

      clearStickers: () =>
        set({ stickers: [], selectedStickerId: null, draggingStickerId: null }),

      setFoodSimEnabled: (foodSimEnabled) => set({ foodSimEnabled }),
      toggleFoodSim: () => set({ foodSimEnabled: !get().foodSimEnabled }),
    },
  }))
}

export function ConfiguratorStoreProvider({ children, initialState }) {
  const storeRef = useRef(null)
  if (!storeRef.current) storeRef.current = createConfiguratorStore(initialState)

  return createElement(
    ConfiguratorStoreContext.Provider,
    { value: storeRef.current },
    children,
  )
}

export function useConfiguratorStore(selector) {
  const store = useContext(ConfiguratorStoreContext)
  if (!store) {
    throw new Error(
      'useConfiguratorStore must be used within ConfiguratorStoreProvider',
    )
  }
  return useStore(store, selector)
}
