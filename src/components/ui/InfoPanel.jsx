import { useConfiguratorStore } from '../../store/ConfiguratorStore'

function formatNumber(value, digits = 2) {
  if (!Number.isFinite(value)) return '--'
  return value.toFixed(digits)
}

function formatCm(value) {
  if (!Number.isFinite(value)) return '--'
  return (value * 100).toFixed(1)
}

export function InfoPanel() {
  const theme = useConfiguratorStore((s) => s.theme)
  const isBowlSpawned = useConfiguratorStore((s) => s.isBowlSpawned)
  const bowlPosition = useConfiguratorStore((s) => s.bowlPosition)
  const bowlDimensions = useConfiguratorStore((s) => s.bowlDimensions)

  const [x, y, z] = bowlPosition
  const width = bowlDimensions?.width
  const height = bowlDimensions?.height
  const depth = bowlDimensions?.depth

  const panelClass =
    theme === 'dark'
      ? 'border-white/10 bg-black/60 text-zinc-50'
      : 'border-black/10 bg-white/80 text-zinc-900'

  const labelClass = theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'

  return (
    <div
      className={`pointer-events-none absolute right-4 top-16 rounded-md border px-3 py-2 text-xs backdrop-blur ${panelClass}`}
    >
      <div className={`text-[10px] uppercase tracking-widest ${labelClass}`}>
        Scene Info
      </div>
      <div className="mt-2 space-y-1 font-mono">
        <div>
          Pos X {formatNumber(x)} Y {formatNumber(y)} Z {formatNumber(z)}
        </div>
        <div>
          Size W {formatCm(width)}cm H {formatCm(height)}cm D {formatCm(depth)}cm
        </div>
      </div>
      {!isBowlSpawned ? (
        <div className={`mt-2 text-[11px] ${labelClass}`}>No bowl loaded</div>
      ) : null}
    </div>
  )
}
