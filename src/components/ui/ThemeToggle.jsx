import { useConfiguratorStore } from '../../store/ConfiguratorStore'

function SunIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 4.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 12 4.75ZM6.47 6.47a.75.75 0 0 1 1.06 0l.35.35a.75.75 0 1 1-1.06 1.06l-.35-.35a.75.75 0 0 1 0-1.06Zm11.55 0a.75.75 0 0 1 0 1.06l-.35.35a.75.75 0 1 1-1.06-1.06l.35-.35a.75.75 0 0 1 1.06 0ZM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 1.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM4.75 12a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 4.75 12Zm12.75 0a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Zm-9.98 5.18a.75.75 0 0 1 1.06 0l.35.35a.75.75 0 0 1-1.06 1.06l-.35-.35a.75.75 0 0 1 0-1.06Zm8.56 0a.75.75 0 0 1 0 1.06l-.35.35a.75.75 0 1 1-1.06-1.06l.35-.35a.75.75 0 0 1 1.06 0ZM12 18.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z"
      />
    </svg>
  )
}

function MoonIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M20.3 14.6a8.1 8.1 0 0 1-10.9-10.9 8.3 8.3 0 1 0 10.9 10.9Z"
      />
    </svg>
  )
}

export function ThemeToggle() {
  const theme = useConfiguratorStore((s) => s.theme)
  const toggleTheme = useConfiguratorStore((s) => s.actions.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative flex h-8 w-14 items-center rounded-full border px-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 ${
        isDark
          ? 'border-white/10 bg-zinc-900/80 text-zinc-100'
          : 'border-black/10 bg-white text-zinc-800'
      }`}
      aria-label="Toggle theme"
    >
      <span
        className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full transition ${
          isDark ? 'translate-x-6 bg-zinc-800' : 'translate-x-0 bg-zinc-100'
        }`}
      />
      <span className="relative z-10 flex w-full items-center justify-between">
        <SunIcon className={`h-3.5 w-3.5 ${isDark ? 'opacity-40' : 'opacity-100'}`} />
        <MoonIcon className={`h-3.5 w-3.5 ${isDark ? 'opacity-100' : 'opacity-40'}`} />
      </span>
    </button>
  )
}
