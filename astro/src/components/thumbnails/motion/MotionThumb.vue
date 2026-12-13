<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { applyFrame, buildMarkup, wrap, H, W } from '~/components/thumbnails/motion/kit'
import type { MotionScene } from '~/components/thumbnails/motion/kit'

/**
 * Card thumbnail that plays one of the motion studies in this folder.
 *
 * The server renders the resting frame, so the grid shows a finished image
 * before any script runs. On the client the study plays only while the card
 * is on screen and the tab is visible; hovering or focusing the card's link
 * speeds it up. With reduced motion it stays on the resting frame.
 */
const props = defineProps<{
  scene: MotionScene
  label?: string
  /** Swap image addresses, for the preview page. */
  assets?: Record<string, string>
}>()

const id = `mt-${useId().replace(/[^\w-]/g, '')}`
const markup = buildMarkup(props.scene, { id, assets: props.assets })
const svgRef = ref<SVGSVGElement | null>(null)

let teardown: (() => void) | null = null

onMounted(() => {
  const svg = svgRef.value
  if (!svg) return

  const scene = props.scene
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cache = { last: new Map<string, string>() } as Parameters<typeof applyFrame>[2]
  const host: HTMLElement | null = svg.closest('a') ?? svg.parentElement
  let clock = scene.rest
  let speed = 1
  let hurry = false
  let onScreen = false
  let raf = 0
  let lastTime = 0

  const paint = () => applyFrame(svg, scene.frame(clock), cache)

  function frame(now: number) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0
    lastTime = now
    speed += ((hurry ? scene.fastForward : 1) - speed) * Math.min(1, dt * 4)
    clock = wrap(clock + dt * speed, scene.cycle)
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
      clock = scene.rest
      paint()
    }
    sync()
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    },
    { threshold: 0.25 },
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
  <div class="motion-thumb" :data-grain="props.scene.grain > 0.15 ? 'strong' : props.scene.grain > 0 ? 'soft' : 'none'">
    <svg
      ref="svgRef"
      class="motion-thumb__scene"
      :viewBox="`0 0 ${W} ${H}`"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      :aria-label="props.label"
      focusable="false"
      v-html="markup"
    />
    <div class="motion-thumb__grain" aria-hidden="true" />
  </div>
</template>

<style scoped>
.motion-thumb {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #1d1b1a;
  pointer-events: none;
}

.motion-thumb__scene {
  display: block;
  width: 100%;
  height: 100%;
}

/* Fine film grain over every study, so flat colour never reads as a vector fill. */
.motion-thumb__grain {
  position: absolute;
  inset: 0;
  background-image: url('/projects/motion/grain.webp');
  background-size: 128px 128px;
  mix-blend-mode: overlay;
  opacity: 0.1;
}

.motion-thumb[data-grain='strong'] .motion-thumb__grain {
  opacity: 0.18;
}

.motion-thumb[data-grain='none'] .motion-thumb__grain {
  display: none;
}

/* Blend modes the studies ask for by class (the SVG is injected, so these are not scoped). */
.motion-thumb :deep(.mt-multiply) {
  mix-blend-mode: multiply;
}

.motion-thumb :deep(.mt-screen) {
  mix-blend-mode: screen;
}

.motion-thumb :deep(.mt-isolate) {
  isolation: isolate;
}
</style>
