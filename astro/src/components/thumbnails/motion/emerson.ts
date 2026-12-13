/**
 * Emerson ecommerce assets: "The listing, end to end."
 *
 * The work is a full A+ content stack for Emerson's boombox line, so the card
 * shows it as one: every module, in order, on a single listing page laid at
 * an angle across Emerson's navy key art, scrolling past like a shopper
 * reading down the page, while the wordmark holds the left side.
 */
import { ASSET_ROOT, wrap } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const MODULES = 11
const MOD_W = 760
const MOD_H = 312
const GAP = 18
const PAD = 22
const STEP = MOD_H + GAP
const LOOP = STEP * MODULES
/** Page scroll speed, in page pixels per second. */
const SPEED = 165
const CYCLE = LOOP / SPEED
/** The listing page lies on this plane. */
const PLANE = 'translate(808 -160) rotate(14) skewX(-6) scale(0.79)'
const PAGE_H = 2200

function frame(t: number): Frame {
  const offset = wrap(t * SPEED, LOOP)
  return {
    scroll: { transform: `translate(0 ${(-offset).toFixed(1)})` },
  }
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const mods = Array.from({ length: MODULES * 2 }, (_, i) =>
    `<image href="${k.src(`m${(i % MODULES) + 1}`)}" x="${PAD}" y="${PAD + i * STEP}" width="${MOD_W}" height="${MOD_H}"/>`).join('')
  return `
<defs>
  <clipPath id="${k.ref('page')}"><rect width="${MOD_W + PAD * 2}" height="${PAGE_H}" rx="18"/></clipPath>
  <linearGradient id="${k.ref('fade')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#0f2547" stop-opacity="0.85"/>
    <stop offset="0.42" stop-color="#0f2547" stop-opacity="0.35"/>
    <stop offset="0.6" stop-color="#0f2547" stop-opacity="0"/>
  </linearGradient>
  <filter id="${k.ref('shadow')}" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="22"/></filter>
</defs>
<image href="${k.src('field')}" width="1280" height="800" preserveAspectRatio="xMidYMid slice"/>
<g transform="${PLANE}">
  <rect x="40" y="60" width="${MOD_W + PAD * 2}" height="${PAGE_H}" rx="18" fill="#030b1c" opacity="0.6" filter="url(#${k.ref('shadow')})"/>
  <g clip-path="url(#${k.ref('page')})">
    <rect width="${MOD_W + PAD * 2}" height="${PAGE_H}" fill="#f3f6fb"/>
    <g ${k.n('scroll')}>${mods}</g>
  </g>
</g>
<rect width="1280" height="800" fill="url(#${k.ref('fade')})"/>
<image href="${k.src('logo')}" x="144" y="374" width="396" height="52"/>
`
}

export const emersonScene: MotionScene = {
  cycle: CYCLE,
  rest: 0.18,
  fastForward: 1.55,
  grain: 0.12,
  assets: {
    field: `${ASSET_ROOT}/emerson/field.webp`,
    logo: `${ASSET_ROOT}/emerson/logo.webp`,
    ...Object.fromEntries(Array.from({ length: MODULES }, (_, i) => [`m${i + 1}`, `${ASSET_ROOT}/emerson/module-${String(i + 1).padStart(2, '0')}.webp`])),
  },
  frame,
  markup,
}
