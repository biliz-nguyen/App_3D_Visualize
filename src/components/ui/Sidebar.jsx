import { useState } from 'react'

import { ASSET_CATALOG } from '../../assets/catalog'
import { useConfiguratorStore } from '../../store/ConfiguratorStore'

import { AssetGallery } from './AssetGallery'
import { AdvancedColorPicker } from './AdvancedColorPicker'
import { RotationKnob } from './RotationKnob'

// ─── Icons ───────────────────────────────────────────────────────────────────

function ChevronIcon({ isOpen, className = '' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`${className} transition ${isOpen ? 'rotate-180' : ''}`}
    >
      <path
        fill="currentColor"
        d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z"
      />
    </svg>
  )
}

function TrashIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193v-.443A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/**
 * Preset sticker gallery tile
 */
function StickerTile({ sticker, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={sticker.name}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '6px 4px',
        borderRadius: 8,
        border: isActive ? '1.5px solid #a78bfa' : '1.5px solid rgba(255,255,255,0.08)',
        background: isActive ? 'rgba(167,139,250,0.12)' : 'rgba(255,255,255,0.03)',
        cursor: 'pointer',
        transition: 'all 0.15s',
        minWidth: 54,
        flex: '1 1 0',
      }}
    >
      <img
        src={sticker.textureUrl}
        alt={sticker.name}
        style={{ width: 32, height: 32, objectFit: 'contain' }}
        draggable={false}
      />
      <span style={{ fontSize: 9, color: isActive ? '#c4b5fd' : '#71717a', whiteSpace: 'nowrap' }}>
        {sticker.name}
      </span>
    </button>
  )
}

/**
 * Scale slider with live value label
 */
function ScaleSlider({ value, onChange, disabled }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 10, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Scale
        </span>
        <span style={{ fontSize: 11, color: '#a1a1aa', fontVariantNumeric: 'tabular-nums' }}>
          {typeof value === 'number' ? value.toFixed(2) : '—'}
        </span>
      </div>
      <input
        type="range"
        min={0.5}
        max={2.0}
        step={0.01}
        value={value ?? 0.25}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', cursor: disabled ? 'not-allowed' : 'pointer', accentColor: '#a78bfa' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#52525b' }}>
        <span>0.5×</span>
        <span>2.0×</span>
      </div>
    </div>
  )
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────

export function Sidebar() {
  const isBowlSpawned    = useConfiguratorStore((s) => s.isBowlSpawned)
  const bowlPosition     = useConfiguratorStore((s) => s.bowlPosition)
  const bowlModelId      = useConfiguratorStore((s) => s.bowlModelId)
  const bowlColor        = useConfiguratorStore((s) => s.bowlColor)
  const bowlScale        = useConfiguratorStore((s) => s.bowlScale)
  const activeStickerAssetId = useConfiguratorStore((s) => s.activeStickerAssetId)
  const isPlacingSticker = useConfiguratorStore((s) => s.isPlacingSticker)
  const selectedStickerId = useConfiguratorStore((s) => s.selectedStickerId)
  const customStickerUrl = useConfiguratorStore((s) => s.customStickerUrl)
  const stickers         = useConfiguratorStore((s) => s.stickers)
  const stickersCount    = useConfiguratorStore((s) => s.stickers.length)
  const petName          = useConfiguratorStore((s) => s.petName)
  const actions          = useConfiguratorStore((s) => s.actions)

  const [isBowlMenuOpen,         setIsBowlMenuOpen]         = useState(true)
  const [isAdvancedPositionOpen, setIsAdvancedPositionOpen] = useState(false)
  const [isColorOpen,            setIsColorOpen]            = useState(false)
  const [isStickerHubOpen,       setIsStickerHubOpen]       = useState(true)
  const [isStickerTransformOpen, setIsStickerTransformOpen] = useState(false)

  const selectedSticker  = stickers.find((s) => s.id === selectedStickerId)
  const selectedRotation = selectedSticker?.rotation ?? [0, 0, 0]
  const selectedScale    = selectedSticker?.scale ?? 0.25
  const rotDeg           = (selectedRotation[2] * 180) / Math.PI
  const stickerTransformOpen = isStickerTransformOpen || Boolean(selectedSticker)

  // ── Style tokens ────────────────────────────────────────────────────────────
  const panelClass =
    'rounded-md border border-white/10 bg-zinc-900/50 p-3'
  const headerButtonClass =
    'flex w-full items-center justify-between rounded-md border border-white/10 bg-zinc-900/40 px-3 py-2 text-sm text-zinc-100 transition hover:bg-zinc-900/60'
  const inputClass =
    'rounded-md border border-white/10 bg-zinc-950/60 px-2 py-1 text-xs text-zinc-100 outline-none transition focus:border-zinc-400 disabled:opacity-50'
  const labelClass = 'text-[11px] uppercase tracking-wide text-zinc-500'

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const updatePosition = (index, value) => {
    const nextValue = Number.parseFloat(value)
    if (!Number.isFinite(nextValue)) return
    const next = [...bowlPosition]
    next[index] = nextValue
    actions.setBowlPosition(next)
  }

  const updateBowlScale = (value) => {
    const nextValue = Number.parseFloat(value)
    if (!Number.isFinite(nextValue)) return
    actions.setBowlScale(clamp(nextValue, 0.5, 2))
  }

  const updateStickerScale = (value) => {
    if (!selectedSticker) return
    const next = clamp(Number.parseFloat(value), 0.5, 2.0)
    if (!Number.isFinite(next)) return
    actions.updateSticker(selectedSticker.id, { scale: next })
  }

  const updateStickerRotationDeg = (deg) => {
    if (!selectedSticker) return
    const radians = (deg * Math.PI) / 180
    actions.updateSticker(selectedSticker.id, {
      rotation: [selectedRotation[0], selectedRotation[1], radians],
    })
  }

  const activatePreset = (sticker) => {
    actions.setActiveStickerAssetId(sticker.id)
  }

  const placeTextDecal = () => {
    if (!petName.trim()) return
    actions.setActiveStickerAssetId('text')
    actions.setIsPlacingSticker(true)
  }

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="pointer-events-none absolute inset-0">
      <aside
        className="dark pointer-events-auto absolute inset-x-0 bottom-0 max-h-[60svh] overflow-y-auto border-t border-white/10 bg-zinc-950/85 p-4 text-zinc-100 backdrop-blur-md md:inset-y-0 md:left-0 md:right-auto md:max-h-none md:w-80 md:border-r md:border-t-0"
        aria-label="Configurator controls"
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
            3D Pet Bowl
          </div>
          <div className="text-[11px] text-zinc-500">Decals: {stickersCount}</div>
        </div>

        <div className="mt-5 space-y-5">

          {/* ══ Bowl Gallery ══ */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className={labelClass}>Bowl</div>
              {isBowlSpawned ? (
                <button
                  type="button"
                  onClick={() => actions.removeBowl()}
                  className="text-[11px] text-zinc-400 transition hover:text-zinc-200"
                >
                  Remove
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setIsBowlMenuOpen((open) => !open)}
              className={headerButtonClass}
              aria-expanded={isBowlMenuOpen}
            >
              <span className="font-medium">Bowl Gallery</span>
              <ChevronIcon isOpen={isBowlMenuOpen} className="h-4 w-4 text-zinc-400" />
            </button>
            {isBowlMenuOpen ? (
              <div className={panelClass}>
                <div className={labelClass}>Presets</div>
                <div className="mt-2">
                  <AssetGallery
                    items={ASSET_CATALOG.bowls}
                    selectedId={bowlModelId}
                    onSelect={actions.setBowlPresetId}
                  />
                </div>

                <div className="mt-4 space-y-2">
                  <div className={labelClass}>Scale</div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0.5}
                      max={2}
                      step={0.05}
                      value={bowlScale}
                      onChange={(event) => updateBowlScale(event.target.value)}
                      className="h-2 flex-1 cursor-pointer accent-zinc-200"
                    />
                    <input
                      type="number"
                      min={0.5}
                      max={2}
                      step={0.05}
                      value={bowlScale}
                      onChange={(event) => updateBowlScale(event.target.value)}
                      className={`${inputClass} w-16`}
                    />
                  </div>
                </div>

                <label className="mt-4 inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-white/10 bg-zinc-950/70 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-950/90">
                  Upload your own (.glb)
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
                        alert('Please upload a valid .glb file.')
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
              </div>
            ) : null}
          </section>

          {/* ══ Advanced Position ══ */}
          <section className="space-y-3">
            <button
              type="button"
              onClick={() => setIsAdvancedPositionOpen((open) => !open)}
              className={headerButtonClass}
              aria-expanded={isAdvancedPositionOpen}
            >
              <span className="font-medium">Advanced Position</span>
              <ChevronIcon isOpen={isAdvancedPositionOpen} className="h-4 w-4 text-zinc-400" />
            </button>
            {isAdvancedPositionOpen ? (
              <div className={panelClass}>
                <div className="grid grid-cols-3 gap-2">
                  {['X', 'Y', 'Z'].map((axis, index) => (
                    <label
                      key={axis}
                      className="flex flex-col gap-1 text-[10px] uppercase tracking-wide text-zinc-500"
                    >
                      {axis}
                      <input
                        type="number"
                        step="0.01"
                        inputMode="decimal"
                        value={bowlPosition[index]}
                        onChange={(event) => updatePosition(index, event.target.value)}
                        disabled={!isBowlSpawned}
                        className={inputClass}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* ══ Color ══ */}
          <section className="space-y-3">
            <button
              type="button"
              onClick={() => setIsColorOpen((open) => !open)}
              className={headerButtonClass}
              aria-expanded={isColorOpen}
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-3.5 w-3.5 rounded-full ring-1 ring-white/20"
                  style={{ backgroundColor: bowlColor }}
                />
                <span className="font-medium">Color</span>
              </span>
              <ChevronIcon isOpen={isColorOpen} className="h-4 w-4 text-zinc-400" />
            </button>
            {isColorOpen ? (
              <div className={panelClass}>
                <AdvancedColorPicker value={bowlColor} onChange={actions.setBowlColor} />
              </div>
            ) : null}
          </section>

          {/* ══ Sticker Assets Hub ══ */}
          <section className="space-y-3">
            <button
              type="button"
              onClick={() => setIsStickerHubOpen((open) => !open)}
              className={headerButtonClass}
              aria-expanded={isStickerHubOpen}
            >
              <span className="font-medium">Sticker Assets</span>
              <ChevronIcon isOpen={isStickerHubOpen} className="h-4 w-4 text-zinc-400" />
            </button>

            {isStickerHubOpen ? (
              <div className={`${panelClass} space-y-4`}>

                {/* ── Preset Gallery ── */}
                <div>
                  <div className={labelClass + ' mb-2'}>Preset Stickers</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ASSET_CATALOG.stickers.map((sticker) => (
                      <StickerTile
                        key={sticker.id}
                        sticker={sticker}
                        isActive={activeStickerAssetId === sticker.id}
                        onClick={() => activatePreset(sticker)}
                      />
                    ))}
                  </div>
                </div>

                {/* ── Custom Upload ── */}
                <div>
                  <div className={labelClass + ' mb-2'}>Custom PNG</div>
                  <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-white/10 bg-zinc-950/70 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-950/90">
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

                  {customStickerUrl ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 8,
                        padding: '6px 8px',
                        borderRadius: 6,
                        background: 'rgba(167,139,250,0.1)',
                        border: '1px solid rgba(167,139,250,0.25)',
                      }}
                    >
                      <img src={customStickerUrl} alt="custom sticker preview" style={{ width: 28, height: 28, objectFit: 'contain' }} />
                      <span style={{ fontSize: 11, color: '#c4b5fd', flex: 1 }}>Custom ready</span>
                      <button
                        type="button"
                        onClick={() => activatePreset({ id: 'custom' })}
                        style={{
                          fontSize: 10,
                          color: '#a78bfa',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: 'rgba(167,139,250,0.15)',
                        }}
                      >
                        Select
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* ── Pet Name Text Decal ── */}
                <div>
                  <div className={labelClass + ' mb-2'}>Pet Name Decal</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input
                      type="text"
                      id="pet-name-input"
                      placeholder="e.g. Max, Luna, Buddy…"
                      maxLength={18}
                      value={petName}
                      onChange={(e) => actions.setPetName(e.target.value)}
                      className={inputClass}
                      style={{ width: '100%', paddingTop: 6, paddingBottom: 6 }}
                    />
                    <button
                      type="button"
                      id="place-name-btn"
                      disabled={!petName.trim() || !isBowlSpawned}
                      onClick={placeTextDecal}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        padding: '7px 12px',
                        borderRadius: 6,
                        border: '1px solid rgba(167,139,250,0.3)',
                        background: petName.trim() && isBowlSpawned
                          ? 'rgba(167,139,250,0.18)'
                          : 'rgba(255,255,255,0.04)',
                        color: petName.trim() && isBowlSpawned ? '#c4b5fd' : '#52525b',
                        fontSize: 12,
                        fontWeight: 500,
                        cursor: petName.trim() && isBowlSpawned ? 'pointer' : 'not-allowed',
                        transition: 'all 0.15s',
                        width: '100%',
                      }}
                    >
                      ✏️ Place Name on Bowl
                    </button>
                    <div style={{ fontSize: 10, color: '#52525b' }}>
                      {activeStickerAssetId === 'text' && isPlacingSticker
                        ? '👆 Click on the bowl to place the name'
                        : 'Type a name, then click the bowl after placing'}
                    </div>
                  </div>
                </div>

                {/* ── Place mode status + Clear ── */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {isPlacingSticker && activeStickerAssetId ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '5px 10px',
                        borderRadius: 6,
                        background: 'rgba(167,139,250,0.12)',
                        border: '1px solid rgba(167,139,250,0.25)',
                      }}
                    >
                      <span style={{ fontSize: 11, color: '#c4b5fd' }}>
                        Place mode: <strong>{activeStickerAssetId}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => actions.setIsPlacingSticker(false)}
                        style={{ fontSize: 10, color: '#a1a1aa', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        Exit
                      </button>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={actions.clearStickers}
                    disabled={stickersCount === 0}
                    className="inline-flex flex-1 items-center justify-center rounded-md border border-white/10 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/5 disabled:opacity-50"
                  >
                    Clear All Decals
                  </button>
                </div>

              </div>
            ) : null}
          </section>

          {/* ══ Sticker Transform ══ */}
          <section className="space-y-3">
            <button
              type="button"
              onClick={() => setIsStickerTransformOpen((open) => !open)}
              className={headerButtonClass}
              aria-expanded={stickerTransformOpen}
            >
              <span className="font-medium">Decal Transform</span>
              <ChevronIcon isOpen={stickerTransformOpen} className="h-4 w-4 text-zinc-400" />
            </button>

            {stickerTransformOpen ? (
              <div className={panelClass}>
                {/* Selected sticker info */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 11, color: '#71717a' }}>
                    {selectedSticker
                      ? selectedSticker.type === 'text'
                        ? `Name: "${selectedSticker.text}"`
                        : `Sticker: ${selectedSticker.assetId}`
                      : 'No decal selected'}
                  </span>
                  {selectedSticker ? (
                    <button
                      type="button"
                      onClick={() => actions.removeSticker(selectedSticker.id)}
                      title="Delete selected decal"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 4,
                        border: '1px solid rgba(239,68,68,0.3)',
                        background: 'rgba(239,68,68,0.1)',
                        color: '#f87171',
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <TrashIcon className="h-3 w-3" /> Delete
                    </button>
                  ) : null}
                </div>

                {/* Scale slider */}
                <ScaleSlider
                  value={selectedSticker ? selectedScale : 0.25}
                  onChange={updateStickerScale}
                  disabled={!selectedSticker}
                />

                {/* Rotation knob */}
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 10, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Rotate
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <RotationKnob
                      value={(rotDeg + 360) % 360}
                      onChange={updateStickerRotationDeg}
                      disabled={!selectedSticker}
                    />
                    <div style={{ fontSize: 11, color: '#a1a1aa', lineHeight: 1.6 }}>
                      <div>Drag the knob</div>
                      <div>to rotate the</div>
                      <div>selected decal.</div>
                    </div>
                  </div>
                </div>

                {/* Tip */}
                <div style={{ marginTop: 12, fontSize: 10, color: '#3f3f46', lineHeight: 1.5 }}>
                  💡 Click a decal on the bowl to select it, then drag to reposition.
                </div>
              </div>
            ) : null}
          </section>

        </div>
      </aside>
    </div>
  )
}
