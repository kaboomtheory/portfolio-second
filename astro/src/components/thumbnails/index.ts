import type { Component } from 'vue'
import VictorCassetteThumb from '~/components/thumbnails/VictorCassetteThumb.vue'

/**
 * Project cards that show an animated thumbnail in place of the Sanity image,
 * keyed by project slug. The Sanity thumbnail is still used everywhere else
 * (social images, project pages).
 */
const animatedThumbnails: Record<string, Component> = {
  'cassette-bluetooth-speaker': VictorCassetteThumb,
}

export function animatedThumbnailFor(slug?: string | null): Component | null {
  return (slug && animatedThumbnails[slug]) || null
}
