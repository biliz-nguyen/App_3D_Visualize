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
    bowlDimensions: null,

    bowlModelId: defaultBowlModelId,
    bowlColor: defaultBowlColor,
    bowlTextureId: null,

    customStickerUrl: null,
    activeStickerAssetId: defaultStickerAssetId,
    isPlacingSticker: false,
    selectedStickerId: null,
    draggingStickerId: null,
    stickers: [],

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
      setBowlPosition: (bowlPosition) => set({ bowlPosition }),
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

      setActiveStickerAssetId: (activeStickerAssetId) =>
        set({ activeStickerAssetId, isPlacingSticker: true, selectedStickerId: null }),
      setIsPlacingSticker: (isPlacingSticker) => set({ isPlacingSticker }),
      setSelectedStickerId: (selectedStickerId) => set({ selectedStickerId }),
      startStickerDrag: (draggingStickerId) =>
        set({ draggingStickerId, isPlacingSticker: false, selectedStickerId: draggingStickerId }),
      endStickerDrag: () => set({ draggingStickerId: null }),

      addSticker: (partialSticker = {}) => {
        const state = get()
        const assetId = partialSticker.assetId ?? state.activeStickerAssetId
        if (!assetId) return

        const index = state.stickers.length
        const textureUrl =
          partialSticker.textureUrl ??
          (assetId === 'custom' ? state.customStickerUrl : null)
        const sticker = {
          id: partialSticker.id ?? createStickerId(),
          assetId,
          textureUrl: textureUrl ?? undefined,
          position: [0, 0.05 + index * 0.005, 0.22],
          rotation: [0, 0, 0],
          scale: 0.25,
          ...partialSticker,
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
