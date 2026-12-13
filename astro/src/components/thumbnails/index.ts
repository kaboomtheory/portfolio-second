import { defineComponent, h } from 'vue'
import type { Component } from 'vue'
import VictorCassetteThumb from '~/components/thumbnails/VictorCassetteThumb.vue'
import MotionThumb from '~/components/thumbnails/motion/MotionThumb.vue'
import { scenes } from '~/components/thumbnails/motion/scenes'
import type { MotionScene } from '~/components/thumbnails/motion/kit'

/** A card component that plays one motion study. */
function motionThumb(scene: MotionScene): Component {
  return defineComponent({
    name: 'MotionThumbCard',
    props: { label: { type: String, default: undefined } },
    setup(props) {
      return () => h(MotionThumb, { scene, label: props.label })
    },
  })
}

/**
 * Project cards that show an animated thumbnail in place of the Sanity image,
 * keyed by project slug. The Sanity thumbnail is still used everywhere else
 * (social images, project pages).
 */
const animatedThumbnails: Record<string, Component> = {
  'cassette-bluetooth-speaker': VictorCassetteThumb,
  ...Object.fromEntries(Object.entries(scenes).map(([slug, scene]) => [slug, motionThumb(scene)])),
}

export function animatedThumbnailFor(slug?: string | null): Component | null {
  return (slug && animatedThumbnails[slug]) || null
}
