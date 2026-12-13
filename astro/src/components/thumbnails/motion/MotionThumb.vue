<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { applyFrame, buildMarkup, wrap, H, W } from '~/components/thumbnails/motion/kit'
import type { MotionScene } from '~/components/thumbnails/motion/kit'

/**
 * Card thumbnail that plays one of the motion studies in this folder.
 *
 * The server renders the resting frame, so the grid shows a finished image
 * before any script runs. Hover or focus plays the selected card. Touch screens
 * get one pass per visit. Reduced motion always keeps the resting image.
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
  const touch = window.matchMedia('(hover: none)')
  let hovering = false
  let focused = false
  let elapsed = 0
  let onScreen = false
  let raf = 0
  let lastTime = 0

  const paint = () => applyFrame(svg, scene.frame(clock), cache)

  function frame(now: number) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0
    lastTime = now
    const active = hovering || focused
    elapsed += dt * (active ? scene.fastForward : 1)
    if (!active && elapsed >= scene.cycle) {
      raf = 0
      clock = scene.rest
      paint()
      return
    }
    clock = wrap(scene.rest + elapsed, scene.cycle)
    paint()
    raf = requestAnimationFrame(frame)
  }

  function sync() {
    const play = hovering || focused || touch.matches
    const reset = !onScreen || motion.matches || !play
    if (reset && elapsed > 0) {
      elapsed = 0
      clock = scene.rest
      paint()
    }
    const run = !reset && document.visibilityState === 'visible'
      && (hovering || focused || elapsed < scene.cycle)
    if (run && !raf) {
      lastTime = 0
      raf = requestAnimationFrame(frame)
    } else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.25
      sync()
    },
    { threshold: 0.25 },
  )
  observer.observe(svg)

  const pointerOn = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    hovering = true
    sync()
  }
  const pointerOff = () => {
    hovering = false
    sync()
  }
  const focusOn = () => {
    focused = host?.matches(':focus-visible') ?? false
    sync()
  }
  const focusOff = () => {
    focused = false
    sync()
  }

  host?.addEventListener('pointerenter', pointerOn)
  host?.addEventListener('pointerleave', pointerOff)
  host?.addEventListener('focusin', focusOn)
  host?.addEventListener('focusout', focusOff)
  touch.addEventListener('change', sync)
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)

  teardown = () => {
    if (raf) cancelAnimationFrame(raf)
    observer.disconnect()
    host?.removeEventListener('pointerenter', pointerOn)
    host?.removeEventListener('pointerleave', pointerOff)
    host?.removeEventListener('focusin', focusOn)
    host?.removeEventListener('focusout', focusOff)
    touch.removeEventListener('change', sync)
    motion.removeEventListener('change', sync)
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
      :preserveAspectRatio="props.scene.alignLeft ? 'xMinYMid slice' : 'xMidYMid slice'"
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

.motion-thumb :deep(.mt-overlay) {
  mix-blend-mode: overlay;
}

.motion-thumb :deep(.mt-soft-light) {
  mix-blend-mode: soft-light;
}

.motion-thumb :deep(.mt-isolate) {
  isolation: isolate;
}
</style>
