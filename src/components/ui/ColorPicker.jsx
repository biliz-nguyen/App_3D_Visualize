export function ColorPicker({ colors, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => {
        const isSelected = c.value === value
        return (
          <button
            key={c.id}
            type="button"
            aria-label={c.name}
            aria-pressed={isSelected}
            onClick={() => onChange(c.value)}
            className={
              'h-8 w-8 rounded-full ring-1 ring-black/10 transition dark:ring-white/10 ' +
              (isSelected
                ? 'ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-zinc-50 dark:ring-offset-zinc-950'
                : 'hover:scale-[1.02]')
            }
            style={{ backgroundColor: c.value }}
          />
        )
      })}
    </div>
  )
}
