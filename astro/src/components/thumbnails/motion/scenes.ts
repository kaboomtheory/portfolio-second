/** Every card motion study, keyed by the project slug in Sanity. */
import type { MotionScene } from './kit.ts'
import { cubbyScene } from './cubby.ts'
import { emersonScene } from './emerson.ts'
import { kaleOfTheWildScene } from './kaleOfTheWild.ts'
import { linkupScene } from './linkup.ts'
import { puchicafeScene } from './puchicafe.ts'
import { radiantValleyScene } from './radiantValley.ts'
import { retroAudioKitScene } from './retroAudioKit.ts'
import { victorEcommerceScene } from './victorEcommerce.ts'

export const scenes: Record<string, MotionScene> = {
  'cubby': cubbyScene,
  'puchicafe': puchicafeScene,
  'kale-of-the-wild': kaleOfTheWildScene,
  'linkup': linkupScene,
  'radiant-valley': radiantValleyScene,
  'Victor': victorEcommerceScene,
  'Emerson': emersonScene,
  'victor-retro-audio-kit': retroAudioKitScene,
}
