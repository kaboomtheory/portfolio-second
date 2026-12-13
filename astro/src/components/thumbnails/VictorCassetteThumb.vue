<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import {
  CYCLE_DURATION,
  FAST_FORWARD,
  INTRO_START,
  advanceClock,
  applyState,
  buildMarkup,
  sceneAt,
} from '~/components/thumbnails/victorCassetteScene'

/**
 * Animated thumbnail for the Victor Cassette Speaker card.
 *
 * Renders the resting frame on the server, so the grid shows a finished image
 * before any script runs. On the client it plays only while the card is on
 * screen: the tape pays out the first time the card scrolls in, then the
 * speaker plays on a loop with a rest between plays. Hovering or focusing
 * the card's link fast-forwards it. With reduced motion it stays on the
 * resting frame.
 */
const props = defineProps<{
  label?: string
}>()

const REST = -0.3
const SPEAKER_SRC = '/projects/victor-cassette/speaker.webp'
const BACKDROP_SRC = '/projects/victor-cassette/backdrop.webp'

const id = `vc-${useId().replace(/[^\w-]/g, '')}`
const markup = buildMarkup(sceneAt(REST), { speakerHref: SPEAKER_SRC, backdropHref: BACKDROP_SRC, id })
const svgRef = ref<SVGSVGElement | null>(null)

let teardown: (() => void) | null = null

onMounted(() => {
  const svg = svgRef.value
  if (!svg) return

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cache = { last: new Map<string, string>() }
  const host: HTMLElement | null = svg.closest('a') ?? svg.parentElement
  let clock = REST
  let speed = 1
  let hurry = false
  let onScreen = false
  let raf = 0
  let lastTime = 0

  const paint = () => applyState(svg, sceneAt(clock), cache)

  function frame(now: number) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0
    lastTime = now
    speed += ((hurry ? FAST_FORWARD : 1) - speed) * Math.min(1, dt * 5)
    clock = advanceClock(clock, dt, speed, hurry)
    if (clock >= CYCLE_DURATION) clock %= CYCLE_DURATION
    paint()
    raf = requestAnimationFrame(frame)
  }

  function sync() {
    const run = onScreen && !motion.matches && document.visibilityState === 'visible'
    if (run && !raf) {
      lastTime = 0
      raf = requestAnimationFrame(frame)
    } else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  function onMotionChange() {
    if (motion.matches) {
      clock = REST
      paint()
    }
    sync()
  }

  // Pack the tape away for the intro only when the card is still off screen,
  // so nobody sees the resting frame disappear.
  const box = svg.getBoundingClientRect()
  const offScreen = box.bottom <= 0 || box.top >= window.innerHeight
  if (!motion.matches && offScreen) {
    clock = INTRO_START
    paint()
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    },
    { threshold: 0.3 },
  )
  observer.observe(svg)

  const pointerOn = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') hurry = true
  }
  const pointerOff = () => {
    hurry = host?.matches(':focus-within') ?? false
  }
  const focusOn = () => {
    hurry = true
  }
  const focusOff = () => {
    hurry = host?.matches(':hover') ?? false
  }

  host?.addEventListener('pointerenter', pointerOn)
  host?.addEventListener('pointerleave', pointerOff)
  host?.addEventListener('focusin', focusOn)
  host?.addEventListener('focusout', focusOff)
  motion.addEventListener('change', onMotionChange)
  document.addEventListener('visibilitychange', sync)

  teardown = () => {
    if (raf) cancelAnimationFrame(raf)
    observer.disconnect()
    host?.removeEventListener('pointerenter', pointerOn)
    host?.removeEventListener('pointerleave', pointerOff)
    host?.removeEventListener('focusin', focusOn)
    host?.removeEventListener('focusout', focusOff)
    motion.removeEventListener('change', onMotionChange)
    document.removeEventListener('visibilitychange', sync)
  }
})

onBeforeUnmount(() => {
  teardown?.()
})
</script>

<template>
  <div class="victor-thumb">
    <svg
      ref="svgRef"
      class="victor-thumb__scene"
      viewBox="0 0 1280 800"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      :aria-label="props.label"
      focusable="false"
      v-html="markup"
    />
    <div class="victor-thumb__grain" aria-hidden="true" />
  </div>
</template>

<style scoped>
.victor-thumb {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #d99a45;
  pointer-events: none;
}

.victor-thumb__scene {
  display: block;
  width: 100%;
  height: 100%;
}

/* Warm key light over the scene (the SVG is injected, so this is not scoped). */
.victor-thumb :deep(.vc-screen) {
  mix-blend-mode: screen;
}

/* Fine grain over the flat vector layers, like the reference render. */
.victor-thumb__grain {
  position: absolute;
  inset: 0;
  background-image: url('/projects/victor-cassette/grain.png');
  background-size: 160px 160px;
  mix-blend-mode: overlay;
  opacity: 0.16;
}
</style>
