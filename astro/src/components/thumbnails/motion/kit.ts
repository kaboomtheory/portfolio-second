/**
 * Shared kit for the project card motion studies.
 *
 * Each study is a `MotionScene`: a 1280 x 800 SVG whose moving parts are
 * named with `data-n`, and a `frame(t)` function that turns a clock (seconds,
 * looping every `cycle`) into the attributes of those parts. The resting frame
 * is `frame(rest)`: the server renders it, the card shows it with reduced
 * motion, and every loop passes through it.
 *
 * Only SVG attributes move (never inline styles), so the cards keep working
 * under the site's hash-based CSP. Scenes import only this file (with its
 * `.ts` extension), so Node can run them directly for the preview render.
 */

export type AttrValue = string | number
export type Attrs = Record<string, AttrValue>
/** Moving attributes by part name. */
export type Frame = Record<string, Attrs>

export interface MarkupKit {
  /** Unique prefix for ids inside this card (several cards share a page). */
  id: string
  /** `data-n` plus the resting attributes for a moving part. */
  n: (name: string) => string
  /** `url(#…)` for an id made with `ref`. */
  url: (local: string) => string
  /** A card-unique id. */
  ref: (local: string) => string
  /** Address of one of the scene's images. */
  src: (key: string) => string
}

export interface MotionScene {
  /** Loop length in seconds. */
  cycle: number
  /** Keep left-aligned campaign copy visible in the narrower card crop. */
  alignLeft?: boolean
  /** Clock of the resting frame. */
  rest: number
  /** Clock speed while the card is hovered or focused. */
  fastForward: number
  /** How strongly the film grain shows, 0 to 1. */
  grain: number
  /** Image addresses by key, relative to the site root. */
  assets: Record<string, string>
  frame: (t: number) => Frame
  markup: (kit: MarkupKit) => string
}

export const W = 1280
export const H = 800
export const ASSET_ROOT = '/projects/motion'

// ---------------------------------------------------------------- numbers

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Progress 0..1 of `t` through the window `a`..`b`. */
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const wrap = (t: number, cycle: number) => ((t % cycle) + cycle) % cycle

export const ease = {
  linear: (x: number) => clamp01(x),
  inOut: (x: number) => {
    const v = clamp01(x)
    return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2
  },
  out: (x: number) => 1 - (1 - clamp01(x)) ** 3,
  in: (x: number) => clamp01(x) ** 3,
  outExpo: (x: number) => {
    const v = clamp01(x)
    return v === 1 ? 1 : 1 - 2 ** (-10 * v)
  },
  inOutSine: (x: number) => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2,
  outBack: (x: number, s = 1.5) => {
    const v = clamp01(x) - 1
    return 1 + (s + 1) * v * v * v + s * v * v
  },
  smooth: (x: number) => {
    const v = clamp01(x)
    return v * v * (3 - 2 * v)
  },
}

/** Rises 0 -> 1 over `a`..`b`, holds, falls back over `c`..`d`. */
export function envelope(t: number, a: number, b: number, c: number, d: number, curve = ease.inOut) {
  return curve(seg(t, a, b)) * (1 - curve(seg(t, c, d)))
}

/** Round for attributes: two decimals is finer than a device pixel here. */
export const r2 = (x: number) => Math.round(x * 100) / 100

export function tf(x: number, y: number, scale = 1, angle = 0, ox = 0, oy = 0) {
  let s = `translate(${r2(x)} ${r2(y)})`
  if (angle) s += ` rotate(${r2(angle)})`
  if (scale !== 1) s += ` scale(${Math.round(scale * 10000) / 10000})`
  if (ox || oy) s += ` translate(${r2(-ox)} ${r2(-oy)})`
  return s
}

/** Mix two #rrggbb colours. */
export function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => Number.parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => Number.parseInt(b.slice(i, i + 2), 16))
  return `#${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp01(t))).toString(16).padStart(2, '0')).join('')}`
}

// ---------------------------------------------------------------- markup

const esc = (v: AttrValue) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function attrs(a: Attrs | undefined) {
  if (!a) return ''
  return Object.entries(a)
    .map(([k, v]) => `${k}="${esc(typeof v === 'number' ? r2(v) : v)}"`)
    .join(' ')
}

/** The scene's SVG body at the resting frame. */
export function buildMarkup(scene: MotionScene, opts: { id: string, assetBase?: string, assets?: Record<string, string> }) {
  const rest = scene.frame(scene.rest)
  const base = opts.assetBase ?? ''
  const kit: MarkupKit = {
    id: opts.id,
    n: (name) => `data-n="${name}" ${attrs(rest[name])}`,
    ref: (local) => `${opts.id}-${local}`,
    url: (local) => `url(#${opts.id}-${local})`,
    src: (key) => {
      const value = opts.assets?.[key] ?? scene.assets[key]
      return esc(/^(https?:|data:)/.test(value) ? value : `${base}${value}`)
    },
  }
  return scene.markup(kit)
}

/** Patch a mounted scene to a new frame, touching only what changed. */
export function applyFrame(svg: Element, frame: Frame, cache: { nodes?: Map<string, Element>, last: Map<string, string> }) {
  if (!cache.nodes) {
    cache.nodes = new Map()
    svg.querySelectorAll('[data-n]').forEach((el) => cache.nodes!.set(el.getAttribute('data-n')!, el))
  }
  for (const name in frame) {
    const el = cache.nodes.get(name)
    if (!el) continue
    const a = frame[name]
    for (const key in a) {
      const raw = a[key]
      const value = typeof raw === 'number' ? String(r2(raw)) : raw
      const slot = `${name}|${key}`
      if (cache.last.get(slot) === value) continue
      cache.last.set(slot, value)
      el.setAttribute(key, value)
    }
  }
}

/** A seeded random stream, so scatter patterns are the same on server and client. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------- finish

/** Seamless texture tiles (grey around mid), for overlay and soft-light passes. */
export const TEXTURES = {
  'tex-plaster': `${ASSET_ROOT}/tex/plaster.webp`,
  'tex-paper': `${ASSET_ROOT}/tex/paper.webp`,
  'tex-stock': `${ASSET_ROOT}/tex/stock.webp`,
} as const
export type TextureKey = keyof typeof TEXTURES

/**
 * A texture laid over an area with a blend (overlay by default). Opacity is
 * how strongly it shows; `tile` is the repeat size in card pixels.
 */
export function texture(
  k: MarkupKit,
  key: TextureKey,
  opts: { opacity: number, blend?: 'overlay' | 'soft-light' | 'multiply' | 'screen', tile?: number, x?: number, y?: number, w?: number, h?: number, clip?: string, n?: string },
) {
  const tile = opts.tile ?? 256
  const id = k.ref(`${key}-${tile}`)
  const { x = 0, y = 0, w = W, h = H } = opts
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${tile}" height="${tile}"><image href="${k.src(key)}" width="${tile}" height="${tile}"/></pattern>`
    + `<rect ${opts.n ? k.n(opts.n) : ''} x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})" class="mt-${opts.blend ?? 'overlay'}" opacity="${opts.opacity}"${opts.clip ? ` clip-path="${opts.clip}"` : ''}/>`
}

/** A soft lens vignette: darkens the corners toward `color`. */
export function vignette(k: MarkupKit, strength: number, color = '#000', cx = 0.5, cy = 0.5) {
  const id = k.ref(`vig-${Math.round(strength * 100)}`)
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.78">`
    + `<stop offset="0.45" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}" stop-opacity="${strength}"/></radialGradient>`
    + `<rect width="${W}" height="${H}" fill="url(#${id})"/>`
}
