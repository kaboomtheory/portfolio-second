/**
 * Victor ecommerce assets: "Crate digging."
 *
 * The listing sells a suitcase record player, so the card flips through its
 * A+ content like records in a crate. Each sleeve is one module (battery,
 * record sizes, Bluetooth, stereo, Since 1901), cropped square on the
 * turntable, standing in a crate between columns of Victor's own colour
 * tiles. The front sleeve tips forward, the stack steps up, and the next
 * one is on top, starting and ending on the Victor logo sleeve.
 */
import { ASSET_ROOT, TEXTURES, ease, lerp, seg, texture, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const BROWN = '#2b1b10'
/** The tile colours, in the order they sit on the logo banner. */
const TILES_LEFT = [
  ['#f05c51', '#e4c1a9', '#5eb8b4'],
  ['#4d4726', '#aa5558', '#ffd99b'],
  ['#260d12', '#d7c494', '#aa5558'],
  ['#ffd99b', '#f05c51', '#e4c1a9'],
  ['#4d4726', '#5eb8b4', '#260d12'],
]
const TILES_RIGHT = [
  ['#d7c494', '#aa5558', '#e37a56'],
  ['#e4c1a9', '#5eb8b4', '#4f3220'],
  ['#e37a56', '#f05c51', '#4d4726'],
  ['#4d4726', '#260d12', '#6a3a3d'],
  ['#ffd99b', '#e37a56', '#5eb8b4'],
]
const TILE = 132
const SLEEVES = ['logo', 'battery', 'records', 'bt-out', 'stereo', 'since'] as const
const N = SLEEVES.length
const SIZE = 586
const BASE = 724
const HOLD = 1.25
const STEP = 2.1
const CYCLE = STEP * N

function frame(t: number): Frame {
  const f: Frame = {}
  const i = Math.floor(t / STEP) % N
  const u = t - Math.floor(t / STEP) * STEP
  const flip = ease.in(seg(u, HOLD, HOLD + 0.5))
  const advance = ease.out(seg(u, HOLD + 0.3, HOLD + 0.85))

  for (let r = 0; r < N; r++) {
    // Slot r holds the sleeve r places behind the front one.
    const sleeve = SLEEVES[(i + r) % N]
    for (const s of SLEEVES) f[`s${r}-${s}`] = { display: s === sleeve ? 'inline' : 'none' }
    if (r === 0) {
      // Tip forward around the bottom edge: the sleeve foreshortens, widens a
      // little as it comes at you, and drops out of the crate.
      const a = (flip * 100 * Math.PI) / 180
      const sy = Math.max(0.001, Math.cos(a))
      const sx = 1 + Math.sin(a) * 0.1
      const drop = flip * 120
      f.s0 = {
        transform: `translate(485 ${BASE + drop}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-SIZE / 2} ${-SIZE})`,
        opacity: 1 - seg(flip, 0.75, 1),
      }
      f.shade0 = { opacity: flip * 0.55 }
      continue
    }
    const pos = r - advance
    const lift = pos * 44
    const scale = 1 - pos * 0.05
    f[`s${r}`] = {
      transform: `translate(485 ${BASE - lift}) scale(${scale.toFixed(4)}) translate(${-SIZE / 2} ${-SIZE})`,
      opacity: r >= N - 1 ? advance * 0.9 : 1,
    }
    f[`shade${r}`] = { opacity: Math.min(0.7, pos * 0.17) }
  }
  // Side tiles drift a touch against the crate for depth.
  const drift = Math.sin((t / CYCLE) * Math.PI * 2) * 6
  f.tilesL = { transform: `translate(${-drift} 0)` }
  f.tilesR = { transform: `translate(${drift} 0)` }
  // The record slips back into the sleeve during each change.
  const tuck = ease.inOut(seg(u, HOLD - 0.43, HOLD + 0.24)) - ease.out(seg(u, HOLD + 0.29, STEP))
  f.record = { transform: `translate(${875 - tuck * 390} 422)` }
  f.label = { transform: `rotate(${360 * t / CYCLE})` }
  f.floor = { opacity: lerp(0.5, 0.62, flip) }
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const tiles = (grid: string[][], x0: number) => grid.map((row, y) => row.map((c, x) =>
    `<rect x="${x0 + x * TILE}" y="${70 + y * TILE}" width="${TILE + 1}" height="${TILE + 1}" fill="${c}"/>`
    + `<path d="M${x0 + x * TILE + 2} ${70 + (y + 1) * TILE - 2} V${70 + y * TILE + 2} H${x0 + (x + 1) * TILE - 2}" fill="none" stroke="#fff" stroke-opacity="0.16" stroke-width="3"/>`
    + `<path d="M${x0 + x * TILE + 2} ${70 + (y + 1) * TILE - 1.5} H${x0 + (x + 1) * TILE - 1.5} V${70 + y * TILE + 2}" fill="none" stroke="#000" stroke-opacity="0.3" stroke-width="3"/>`).join('')).join('')
  const sleeveArt = (s: string) => s === 'logo'
    ? `<rect width="${SIZE}" height="${SIZE}" fill="${BROWN}"/>
       <image href="${k.src('logo')}" x="${SIZE * 0.17}" y="${SIZE * 0.24}" width="${SIZE * 0.66}" height="${SIZE * 0.45}"/>`
    : `<image href="${k.src(s)}" width="${SIZE}" height="${SIZE}"/>`
  const grooves = Array.from({ length: 32 }, (_, i) =>
    `<circle r="${109 + i * 5.3}" fill="none" stroke="#fff" stroke-opacity="${i % 8 ? 0.09 : 0.24}" stroke-width="1.4"/>`).join('')
  const slot = (r: number) => `
<g ${k.n(`s${r}`)}>
  <rect x="-3" y="-3" width="${SIZE + 6}" height="${SIZE + 6}" fill="#000" opacity="0.35" filter="url(#${k.ref('edge')})"/>
  ${SLEEVES.map((s) => `<g ${k.n(`s${r}-${s}`)}>${sleeveArt(s)}</g>`).join('')}
  <rect width="${SIZE}" height="${SIZE}" fill="url(#${k.ref('sheen')})"/>
  <rect width="${SIZE}" height="3" fill="#fff" opacity="0.22"/>
  <rect x="${SIZE - 3}" width="3" height="${SIZE}" fill="#000" opacity="0.25"/>
  <rect ${k.n(`shade${r}`)} width="${SIZE}" height="${SIZE}" fill="#120a05"/>
</g>`
  const slots = Array.from({ length: N }, (_, r) => slot(N - 1 - r)).join('')
  return `
<defs>
  <linearGradient id="${k.ref('vinyl')}" x1="0" y1="0" x2="0.88" y2="1">
    <stop stop-color="#08080a"/><stop offset=".36" stop-color="#181519"/>
    <stop offset=".5" stop-color="#464041"/><stop offset=".64" stop-color="#121116"/>
    <stop offset="1" stop-color="#08080a"/>
  </linearGradient>
  <linearGradient id="${k.ref('sheen')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.14"/>
    <stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.12"/>
  </linearGradient>
  <linearGradient id="${k.ref('vign')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0.35"/>
    <stop offset="0.5" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.45"/>
  </linearGradient>
  <linearGradient id="${k.ref('shelf')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a2f1b"/>
    <stop offset="1" stop-color="#160c06"/>
  </linearGradient>
  <radialGradient id="${k.ref('pool')}" cx="0.5" cy="0.4" r="0.55">
    <stop offset="0" stop-color="#5a3a22" stop-opacity="0.75"/>
    <stop offset="1" stop-color="#5a3a22" stop-opacity="0"/>
  </radialGradient>
  <filter id="${k.ref('edge')}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="${k.ref('floorblur')}" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>
<rect width="1280" height="800" fill="${BROWN}"/>
<g ${k.n('tilesL')} opacity="0.72">${tiles(TILES_LEFT, -40)}</g>
<g ${k.n('tilesR')} opacity="0.72">${tiles(TILES_RIGHT, 1280 - 3 * TILE + 40)}</g>
<rect x="${1280 / 2 - 330}" width="660" height="800" fill="${BROWN}"/>
<rect x="${1280 / 2 - 330}" width="660" height="800" fill="url(#${k.ref('pool')})"/>
<rect y="${BASE - 6}" width="1280" height="${800 - BASE + 6}" fill="url(#${k.ref('shelf')})"/>
<rect y="${BASE - 6}" width="1280" height="2" fill="#c08a5a" opacity="0.25"/>
<rect width="1280" height="800" fill="url(#${k.ref('vign')})"/>
<ellipse ${k.n('floor')} cx="600" cy="${BASE + 10}" rx="495" ry="22" fill="#000" filter="url(#${k.ref('floorblur')})"/>
<g ${k.n('record')}>
  <circle cx="18" cy="26" r="288" fill="#000" opacity="0.45" filter="url(#${k.ref('edge')})"/>
  <circle r="285" fill="${k.url('vinyl')}" stroke="#0a090b" stroke-width="6"/>
  ${grooves}
  <path d="M -200 -190 A 276 276 0 0 1 150 -232" fill="none" stroke="#fff" stroke-opacity="0.16" stroke-width="10" stroke-linecap="round"/>
  <path d="M 200 190 A 276 276 0 0 1 -150 232" fill="none" stroke="#fff" stroke-opacity="0.08" stroke-width="8" stroke-linecap="round"/>
  <g ${k.n('label')}>
    <circle r="101" fill="#f05c51"/>
    <circle r="90" fill="none" stroke="#ffdfa9" stroke-width="3"/>
    <path d="M-60 0 A60 60 0 0 1 60 0" fill="none" stroke="#ffdfa9" stroke-width="22"/>
    <circle r="10" fill="#1a1012"/>
  </g>
</g>
${slots}
${texture(k, 'tex-stock', { opacity: 0.38, tile: 220 })}
${texture(k, 'tex-plaster', { opacity: 0.22, tile: 420, blend: 'soft-light' })}
${vignette(k, 0.5, '#0b0604', 0.45, 0.5)}
`
}

export const victorEcommerceScene: MotionScene = {
  cycle: CYCLE,
  rest: 0.76,
  fastForward: 1.28,
  grain: 0.16,
  assets: {
    logo: `${ASSET_ROOT}/victor/logo.webp`,
    ...TEXTURES,
    ...Object.fromEntries(SLEEVES.filter((s) => s !== 'logo').map((s) => [s, `${ASSET_ROOT}/victor/sleeve-${s}.webp`])),
  },
  frame,
  markup,
}
