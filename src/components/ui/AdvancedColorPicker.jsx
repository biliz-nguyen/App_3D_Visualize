import { useEffect, useMemo, useState } from 'react'

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function normalizeHex(value) {
  if (!value) return '#000000'
  let hex = value.trim().replace(/^#/, '')
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (hex.length !== 6) return '#000000'
  return `#${hex.toLowerCase()}`
}

function hexToRgb(value) {
  const hex = normalizeHex(value).replace('#', '')
  const num = Number.parseInt(hex, 16)
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

function rgbToHex({ r, g, b }) {
  const toHex = (v) => v.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function AdvancedColorPicker({ value, onChange }) {
  const [hexInput, setHexInput] = useState(normalizeHex(value))

  useEffect(() => {
    setHexInput(normalizeHex(value))
  }, [value])

  const rgb = useMemo(() => hexToRgb(value), [value])

  const updateFromRgb = (next) => {
    const nextHex = rgbToHex({
      r: clamp(Math.round(next.r), 0, 255),
      g: clamp(Math.round(next.g), 0, 255),
      b: clamp(Math.round(next.b), 0, 255),
    })
    onChange(nextHex)
  }

  const handleHexCommit = (next) => {
    const normalized = normalizeHex(next)
    setHexInput(normalized)
    onChange(normalized)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(event) => handleHexCommit(event.target.value)}
          className="h-10 w-12 cursor-pointer rounded-md border border-black/10 bg-transparent p-0 dark:border-white/10"
          aria-label="Pick color"
        />
        <div className="flex-1">
          <label className="text-[11px] uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Hex
          </label>
          <input
            type="text"
            value={hexInput}
            onChange={(event) => setHexInput(event.target.value)}
            onBlur={(event) => handleHexCommit(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleHexCommit(event.currentTarget.value)
            }}
            className="mt-1 w-full rounded-md border border-black/10 bg-white/70 px-2 py-1 text-sm text-zinc-900 outline-none transition focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-50"
          />
        </div>
      </div>

      <div className="space-y-2">
        {['r', 'g', 'b'].map((channel) => (
          <label
            key={channel}
            className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            <span className="w-4">{channel}</span>
            <input
              type="range"
              min={0}
              max={255}
              value={rgb[channel]}
              onChange={(event) =>
                updateFromRgb({
                  ...rgb,
                  [channel]: Number.parseInt(event.target.value, 10),
                })
              }
              className="h-2 flex-1 cursor-pointer accent-zinc-900 dark:accent-zinc-50"
            />
            <input
              type="number"
              min={0}
              max={255}
              value={rgb[channel]}
              onChange={(event) =>
                updateFromRgb({
                  ...rgb,
                  [channel]: Number.parseInt(event.target.value, 10),
                })
              }
              className="w-14 rounded-md border border-black/10 bg-white/70 px-2 py-1 text-xs text-zinc-900 outline-none transition focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-50"
            />
          </label>
        ))}
      </div>
    </div>
  )
}
