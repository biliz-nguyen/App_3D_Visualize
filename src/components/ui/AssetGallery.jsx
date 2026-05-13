export function AssetGallery({ items, selectedId, onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => {
        const isSelected = item.id === selectedId
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-pressed={isSelected}
            className={
              'rounded-md border px-3 py-2 text-left text-sm transition ' +
              (isSelected
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900'
                : 'border-black/10 bg-white/60 text-zinc-900 hover:bg-white dark:border-white/10 dark:bg-zinc-950/40 dark:text-zinc-50 dark:hover:bg-zinc-950/60')
            }
          >
            <div className="font-medium">{item.name}</div>
          </button>
        )
      })}
    </div>
  )
}
