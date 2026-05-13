import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'

import { BowlScene } from './components/3d/BowlScene'
import { Sidebar } from './components/ui/Sidebar'
import { InfoPanel } from './components/ui/InfoPanel'
import { ThemeToggle } from './components/ui/ThemeToggle'
import { ConfiguratorStoreProvider } from './store/ConfiguratorStore'
import { useConfiguratorStore } from './store/ConfiguratorStore'
import { useAssetLoader } from './hooks/useAssetLoader'

function AppShell() {
  const theme = useConfiguratorStore((s) => s.theme)
  const isDark = theme === 'dark'

  return (
    <div
      className={`relative h-full w-full ${
        isDark ? 'dark bg-zinc-950 text-zinc-50' : 'bg-zinc-100 text-zinc-900'
      }`}
    >
      <Canvas
        className="absolute inset-0"
        shadows
        gl={{ antialias: true }}
        dpr={[1, 2]}
        camera={{ position: [0, 1.2, 2.6], fov: 45 }}
      >
        <Suspense fallback={null}>
          <BowlScene />
        </Suspense>
      </Canvas>

      <div className="pointer-events-auto absolute right-4 top-4 z-10 flex items-center gap-3">
        <ThemeToggle />
      </div>

      <InfoPanel />
      <Sidebar />
    </div>
  )
}

function App() {
  useAssetLoader()

  return (
    <ConfiguratorStoreProvider>
      <AppShell />
    </ConfiguratorStoreProvider>
  )
}

export default App
