/**
 * Radiant Valley: "Printed in two colours."
 *
 * Each label is a two-colour print: a grape engraving in one ink and the
 * stacked varietal name in another, overprinting where they cross. The card
 * pulls a fresh sheet for each wine (Cabernet, Chardonnay, Rosé), prints the
 * engraving, then drops the type plate into register over it, while the
 * bottle it belongs to settles in beside the label.
 */
import { ASSET_ROOT, TEXTURES, ease, lerp, seg, texture, tf, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const WINES = [
  { key: 'cabernet', paper: '#e3d1aa', field: '#d9dad8' },
  { key: 'chardonnay', paper: '#fed199', field: '#dcdcd9' },
  { key: 'rose', paper: '#ffe3df', field: '#dddbda' },
] as const
const STEP = 4.2
const CYCLE = STEP * WINES.length
/** Label plates are 420 x 788; on the card they print at this size. */
const PLATE_H = 736
const PLATE_W = Math.round((420 / 788) * PLATE_H)
const PANEL_W = 600
const PLATE_X = Math.round((PANEL_W - PLATE_W) / 2)
const PLATE_Y = Math.round((800 - PLATE_H) / 2)

/** Which wine is printing at time t, and how far into its step. */
function now(t: number) {
  const i = Math.floor(t / STEP) % WINES.length
  return { i, u: t - Math.floor(t / STEP) * STEP }
}

function frame(t: number): Frame {
  const f: Frame = {}
  const { i, u } = now(t)
  const prev = (i + WINES.length - 1) % WINES.length

  const sheet = ease.inOut(seg(u, 0, 0.85))
  const line = ease.out(seg(u, 0.55, 1.35))
  const type = ease.outBack(seg(u, 1.15, 1.85), 2.2)
  const typeIn = seg(u, 1.15, 1.3)

  WINES.forEach((w, j) => {
    // Bottom slot: the previous wine, fully printed. Top slot: this one.
    f[`under-${w.key}`] = { display: j === prev ? 'inline' : 'none' }
    f[`over-${w.key}`] = { display: j === i ? 'inline' : 'none' }
    f[`bottle-under-${w.key}`] = { display: j === prev ? 'inline' : 'none' }
    f[`bottle-over-${w.key}`] = { display: j === i ? 'inline' : 'none' }
  })
  f.sheet = { transform: `translate(0 ${Math.round(lerp(830, 0, sheet))})` }
  for (const w of WINES) {
    f[`line-${w.key}`] = { transform: tf(lerp(-34, 0, line), lerp(22, 0, line)), opacity: line }
    f[`type-${w.key}`] = { transform: tf(lerp(30, 0, type), lerp(-18, 0, type)), opacity: typeIn }
  }
  // Bottle: cross-fade in from a slightly closer framing, then a slow push.
  const bottleIn = ease.inOut(seg(u, 0.2, 1.2))
  f.bottle = { opacity: bottleIn, transform: tf(940, 400, lerp(1.08, 1, bottleIn) + 0.012 * seg(u, 1.2, STEP), 0, 940, 400) }
  f['bottle-under'] = { transform: tf(940, 400, 1.012, 0, 940, 400) }
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const panel = (slot: 'under' | 'over') => WINES.map((w) => `
  <g ${k.n(`${slot}-${w.key}`)} class="mt-isolate">
    <rect width="${PANEL_W}" height="800" fill="${w.paper}"/>
    <rect width="${PANEL_W}" height="800" fill="url(#${k.ref('fibre')})" opacity="0.5"/>
    <rect width="${PANEL_W}" height="800" fill="url(#${k.ref('tooth')})" class="mt-overlay" opacity="0.55"/>
    <path d="M48 82V48H82 M518 48H552V82 M48 718V752H82 M518 752H552V718" fill="none" stroke="#39251a" stroke-width="2" opacity=".4"/>
    <g ${slot === 'over' ? k.n(`line-${w.key}`) : ''}><image class="mt-multiply" href="${k.src(`${w.key}-line`)}" x="${PLATE_X}" y="${PLATE_Y}" width="${PLATE_W}" height="${PLATE_H}"/></g>
    <g ${slot === 'over' ? k.n(`type-${w.key}`) : ''}><image class="mt-multiply" href="${k.src(`${w.key}-type`)}" x="${PLATE_X}" y="${PLATE_Y}" width="${PLATE_W}" height="${PLATE_H}"/></g>
  </g>`).join('')
  const bottles = (slot: 'under' | 'over') => WINES.map((w) => `
    <image ${k.n(`bottle-${slot}-${w.key}`)} href="${k.src(`bottle-${w.key}`)}" x="${PANEL_W}" y="0" width="760" height="800" preserveAspectRatio="xMidYMid slice"/>`).join('')
  return `
<defs>
  <pattern id="${k.ref('tooth')}" patternUnits="userSpaceOnUse" width="200" height="200"><image href="${k.src('tex-paper')}" width="200" height="200"/></pattern>
  <linearGradient id="${k.ref('lift')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a1d10" stop-opacity="0"/><stop offset="1" stop-color="#2a1d10" stop-opacity="0.35"/>
  </linearGradient>
  <linearGradient id="${k.ref('light')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2410" stop-opacity="0.12"/>
  </linearGradient>
  <linearGradient id="${k.ref('fibre')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.35"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#7a5a32" stop-opacity="0.18"/>
  </linearGradient>
  <linearGradient id="${k.ref('edge')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2a1d10" stop-opacity="0.32"/>
    <stop offset="1" stop-color="#2a1d10" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect width="1280" height="800" fill="#dcdbd8"/>
<g ${k.n('bottle-under')}>${bottles('under')}</g>
<g ${k.n('bottle')}>${bottles('over')}</g>
<rect x="${PANEL_W}" width="46" height="800" fill="url(#${k.ref('edge')})"/>
<g>${panel('under')}</g>
<g ${k.n('sheet')}><rect y="-26" width="${PANEL_W}" height="30" fill="url(#${k.ref('lift')})"/>${panel('over')}</g>
<rect width="${PANEL_W}" height="800" fill="url(#${k.ref('light')})"/>
${texture(k, 'tex-paper', { opacity: 0.18, tile: 260, blend: 'soft-light' })}
${vignette(k, 0.28, '#1a1410', 0.5, 0.5)}
`
}

export const radiantValleyScene: MotionScene = {
  cycle: CYCLE,
  rest: 3.8,
  fastForward: 1.28,
  grain: 0.2,
  assets: { ...TEXTURES, ...Object.fromEntries(WINES.flatMap((w) => [
    [`${w.key}-line`, `${ASSET_ROOT}/radiant/${w.key}-line.webp`],
    [`${w.key}-type`, `${ASSET_ROOT}/radiant/${w.key}-type.webp`],
    [`bottle-${w.key}`, `${ASSET_ROOT}/radiant/bottle-${w.key}.webp`],
  ])) },
  frame,
  markup,
}
