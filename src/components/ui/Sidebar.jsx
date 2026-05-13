import { ASSET_CATALOG } from '../../assets/catalog'
import { useConfiguratorStore } from '../../store/ConfiguratorStore'

import { AssetGallery } from './AssetGallery'
import { AdvancedColorPicker } from './AdvancedColorPicker'

export function Sidebar() {
  const isBowlSpawned = useConfiguratorStore((s) => s.isBowlSpawned)
  const bowlPosition = useConfiguratorStore((s) => s.bowlPosition)
  const bowlModelId = useConfiguratorStore((s) => s.bowlModelId)
  const bowlColor = useConfiguratorStore((s) => s.bowlColor)
  const activeStickerAssetId = useConfiguratorStore((s) => s.activeStickerAssetId)
  const isPlacingSticker = useConfiguratorStore((s) => s.isPlacingSticker)
  const selectedStickerId = useConfiguratorStore((s) => s.selectedStickerId)
  const customStickerUrl = useConfiguratorStore((s) => s.customStickerUrl)
  const stickers = useConfiguratorStore((s) => s.stickers)
  const stickersCount = useConfiguratorStore((s) => s.stickers.length)
  const actions = useConfiguratorStore((s) => s.actions)

  const selectedSticker = stickers.find((sticker) => sticker.id === selectedStickerId)
  const selectedRotation = selectedSticker?.rotation ?? [0, 0, 0]
  const selectedScale = selectedSticker?.scale ?? 0.25

  const updatePosition = (index, value) => {
    const nextValue = Number.parseFloat(value)
    if (!Number.isFinite(nextValue)) return
    const next = [...bowlPosition]
    next[index] = nextValue
    actions.setBowlPosition(next)
  }

  const updateStickerScale = (value) => {
    if (!selectedSticker) return
    const nextValue = Number.parseFloat(value)
    if (!Number.isFinite(nextValue)) return
    actions.updateSticker(selectedSticker.id, { scale: nextValue })
  }

  const updateStickerRotation = (value) => {
    if (!selectedSticker) return
    const nextValue = Number.parseFloat(value)
    if (!Number.isFinite(nextValue)) return
    const radians = (nextValue * Math.PI) / 180
    actions.updateSticker(selectedSticker.id, {
      rotation: [selectedRotation[0], selectedRotation[1], radians],
    })
  }

  return (
    <div className="pointer-events-none absolute inset-0">
      <aside
        className="pointer-events-auto absolute inset-x-0 bottom-0 max-h-[60svh] overflow-y-auto border-t border-black/10 bg-white/80 p-4 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/70 md:inset-y-0 md:left-0 md:right-auto md:max-h-none md:w-80 md:border-r md:border-t-0"
        aria-label="Configurator controls"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            3D Pet Bowl
          </div>
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            Stickers: {stickersCount}
          </div>
        </div>

        <div className="mt-4 space-y-6">
          <section>
            {isBowlSpawned ? (
              <button
                type="button"
                onClick={() => actions.removeBowl()}
                className="inline-flex w-full items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Remove Bowl
              </button>
            ) : (
              <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
                Upload .glb Bowl
                <input
                  type="file"
                  accept=".glb"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file && file.name.toLowerCase().endsWith('.glb')) {
                      const url = URL.createObjectURL(file)
                      actions.setBowlUrl(url)
                    } else if (file) {
                      console.warn('Invalid file type uploaded. Please select a .glb file.')
                      alert('Please upload a valid .glb file.')
                    }
                    e.target.value = ''
                  }}
                />
              </label>
            )}
          </section>

          <section>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Position
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['X', 'Y', 'Z'].map((axis, index) => (
                <label
                  key={axis}
                  className="flex flex-col gap-1 text-[11px] text-zinc-500 dark:text-zinc-400"
                >
                  {axis}
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    value={bowlPosition[index]}
                    onChange={(event) => updatePosition(index, event.target.value)}
                    disabled={!isBowlSpawned}
                    className="rounded-md border border-black/10 bg-white/70 px-2 py-1 text-xs text-zinc-900 outline-none transition focus:border-zinc-500 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-50"
                  />
                </label>
              ))}
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Style
            </div>
            <div className="mt-3">
              <AssetGallery
                items={ASSET_CATALOG.bowls}
                selectedId={bowlModelId}
                onSelect={actions.setBowlModelId}
              />
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Color
            </div>
            <div className="mt-3">
              <AdvancedColorPicker value={bowlColor} onChange={actions.setBowlColor} />
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Stickers
            </div>
            <div className="mt-3 space-y-3">
              <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
                Upload PNG Sticker
                <input
                  type="file"
                  accept="image/png"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file && file.type === 'image/png') {
                      const url = URL.createObjectURL(file)
                      actions.setCustomStickerUrl(url)
                    } else if (file) {
                      alert('Please upload a valid PNG sticker.')
                    }
                    event.target.value = ''
                  }}
                />
              </label>

              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  {customStickerUrl ? 'Sticker ready to place' : 'Upload a PNG to start'}
                </span>
                <button
                  type="button"
                  onClick={() => actions.setIsPlacingSticker(!isPlacingSticker)}
                  disabled={!customStickerUrl}
                  className="rounded-full border border-black/10 px-2 py-1 text-[11px] font-medium text-zinc-600 disabled:opacity-40 dark:border-white/10 dark:text-zinc-300"
                >
                  {isPlacingSticker ? 'Exit place' : 'Place mode'}
                </button>
              </div>

              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {isPlacingSticker
                  ? `Click on the bowl to place (${activeStickerAssetId ?? 'custom'})`
                  : 'Click a sticker on the bowl to drag it'}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={actions.clearStickers}
                  disabled={stickersCount === 0}
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-black/10 px-3 py-2 text-sm font-medium text-zinc-900 hover:bg-black/5 disabled:opacity-50 dark:border-white/10 dark:text-zinc-50 dark:hover:bg-white/10"
                >
                  Clear Stickers
                </button>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Sticker Transform
            </div>
            <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {selectedSticker ? `Selected: ${selectedSticker.assetId}` : 'No sticker selected'}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Scale
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  value={selectedScale}
                  onChange={(event) => updateStickerScale(event.target.value)}
                  disabled={!selectedSticker}
                  className="rounded-md border border-black/10 bg-white/70 px-2 py-1 text-xs text-zinc-900 outline-none transition focus:border-zinc-500 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-50"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Rotate (deg)
                <input
                  type="number"
                  step="1"
                  inputMode="decimal"
                  value={(selectedRotation[2] * 180) / Math.PI}
                  onChange={(event) => updateStickerRotation(event.target.value)}
                  disabled={!selectedSticker}
                  className="rounded-md border border-black/10 bg-white/70 px-2 py-1 text-xs text-zinc-900 outline-none transition focus:border-zinc-500 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-50"
                />
              </label>
            </div>
          </section>
        </div>
      </aside>
    </div>
  )
}
