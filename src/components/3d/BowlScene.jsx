import { Stage } from './Stage'
import { Lights } from './Lights'
import { Bowl } from './Bowl'
import { Stickers } from './Stickers'
import { FoodParticles } from './FoodParticles'
import { Environment, ContactShadows } from '@react-three/drei'
import { useConfiguratorStore } from '../../store/ConfiguratorStore'
import { getBowlAssetById } from '../../assets/catalog'

export function BowlScene() {
  const theme = useConfiguratorStore((s) => s.theme)
  const isBowlSpawned = useConfiguratorStore((s) => s.isBowlSpawned)
  const bowlUrl = useConfiguratorStore((s) => s.bowlUrl)
  const bowlModelId = useConfiguratorStore((s) => s.bowlModelId)
  const foodSimEnabled = useConfiguratorStore((s) => s.foodSimEnabled)
  const bowlAsset = getBowlAssetById(bowlModelId)

  const isDark = theme === 'dark'
  const environmentPreset = isDark ? 'city' : 'studio'
  const backgroundColor = isDark ? '#0b0b0c' : '#f5f5f5'
  const gridColor = isDark ? '#e5e7eb' : '#111827'
  const shadowOpacity = isDark ? 0.4 : 0.25
  const contactOpacity = isDark ? 0.45 : 0.3

  return (
    <>
      <color attach="background" args={[backgroundColor]} />
      <Environment preset={environmentPreset} />
      <Lights theme={theme} />
      <Stage gridColor={gridColor} shadowOpacity={shadowOpacity}>
        {isBowlSpawned ? (
          <group>
            <Bowl modelUrl={bowlUrl || bowlAsset.glbUrl}>
              <Stickers />
              {foodSimEnabled ? <FoodParticles /> : null}
            </Bowl>
            <ContactShadows
              position={[0, -0.175, 0]}
              opacity={contactOpacity}
              scale={5}
              blur={2}
              far={1}
            />
          </group>
        ) : null}
      </Stage>
    </>
  )
}
