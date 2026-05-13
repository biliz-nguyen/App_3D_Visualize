import { useConfiguratorStore } from '../../store/ConfiguratorStore'
import { Sticker } from './Sticker'

export function Stickers() {
  const stickers = useConfiguratorStore((s) => s.stickers)
  return stickers.map((sticker) => (
    <Sticker key={sticker.id} sticker={sticker} />
  ))
}
