/**
 * Kale of the Wild: "Find flavor in the wildest places."
 *
 * The campaign is a torn-paper collage, so the card tears its way through
 * it. From the key visual, a ragged paper edge rips across the frame to each
 * flavour's flat lay (wasabi ginger, lemon pepper, mango habanero) and back,
 * and a few of the brand's line-drawn leaves ride along on the tear.
 */
import { ASSET_ROOT, TEXTURES, ease, lerp, seeded, seg, texture, tf, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const SHOTS = ['key', 'wasabi', 'lemon', 'mango', 'key'] as const
/** Each tear starts here and takes TEAR seconds. */
const TEARS = [2.6, 5.6, 8.6, 11.6]
const TEAR = 0.92
const CYCLE = 12.6
const SLANT = 0.2
const PAPER = '#f3ecd9'

/** Where the tear's edge is (at the card's middle row), for tear `i`. */
function edgeAt(t: number, i: number) {
  const p = ease.inOut(seg(t, TEARS[i], TEARS[i] + TEAR))
  return lerp(1460, -260, p)
}

function raggedEdge(seed: number, wobble: number, step = 18) {
  const rand = seeded(seed)
  const pts: string[] = []
  for (let y = -60; y <= 860; y += step) {
    const notch = rand() < 0.12 ? (rand() - 0.5) * wobble * 3 : 0
    const x = (y - 400) * SLANT + (rand() - 0.5) * wobble + notch
    pts.push(`${x.toFixed(1)},${y}`)
  }
  return pts
}

/** Paper shape to the right of the tear (the new shot's side). */
function tornShape(seed: number, wobble: number, inset = 0) {
  const pts = raggedEdge(seed, wobble).map((p) => {
    const [x, y] = p.split(',').map(Number)
    return `${(x - inset).toFixed(1)},${y}`
  })
  return `M ${pts.join(' L ')} L 2400,860 L 2400,-60 Z`
}

const LEAVES = ['kale', 'oak', 'herb', 'romaine', 'oak-wide'] as const
const LEAF_SIZE: Record<(typeof LEAVES)[number], [number, number]> = {
  'kale': [130, 88],
  'oak': [96, 171],
  'herb': [84, 111],
  'romaine': [140, 73],
  'oak-wide': [120, 104],
}
/** Which leaves ride each tear, and where on it (row, how far behind the edge). */
const RIDERS: { leaf: (typeof LEAVES)[number], y: number, behind: number, spin: number }[][] = [
  [{ leaf: 'kale', y: 190, behind: 60, spin: 40 }, { leaf: 'herb', y: 610, behind: -30, spin: -30 }],
  [{ leaf: 'oak', y: 260, behind: -20, spin: -50 }, { leaf: 'romaine', y: 660, behind: 70, spin: 35 }],
  [{ leaf: 'oak-wide', y: 150, behind: 40, spin: 45 }, { leaf: 'kale', y: 560, behind: -40, spin: -40 }],
  [{ leaf: 'herb', y: 230, behind: 30, spin: 30 }, { leaf: 'oak', y: 600, behind: -10, spin: -45 }],
]

function frame(t: number): Frame {
  const f: Frame = {}
  // Tears: each new shot's paper edge moves right to left.
  TEARS.forEach((_, i) => {
    const x = edgeAt(t, i)
    const shown = t >= TEARS[i]
    f[`tear${i}`] = { transform: `translate(${shown ? x.toFixed(1) : 1460} 0)` }
    f[`lip${i}`] = { transform: `translate(${shown ? x.toFixed(1) : 1460} 0)` }
    f[`curl${i}`] = { transform: `translate(${shown ? x.toFixed(1) : 1460} 0)`, opacity: Math.sin(seg(t, TEARS[i], TEARS[i] + TEAR + 0.2) * Math.PI) }
  })

  // Slow camera on each shot. The key visual drifts on one continuous
  // clock, so the copy on top at the end of the loop matches the start.
  const keyTau = (tau: number) => ({ transform: tf(640, 400, 1.012 + 0.006 * tau, 0, 640, 400) })
  f.shot0 = keyTau(t)
  f.shot4 = keyTau(t - CYCLE)
  for (let i = 1; i <= 3; i++) {
    const p = seg(t, TEARS[i - 1], TEARS[i] + TEAR)
    const turn = (i % 2 ? 1 : -1) * lerp(-1.4, 1.4, ease.inOutSine(p))
    f[`shot${i}`] = { transform: tf(640, 400, lerp(1.06, 1.1, p), turn, 640, 400) }
  }

  // Leaves ride the tear.
  for (const leaf of LEAVES) f[`leaf-${leaf}`] = { opacity: 0, transform: 'translate(-400 -400)' }
  RIDERS.forEach((riders, i) => {
    const p = seg(t, TEARS[i] - 0.1, TEARS[i] + TEAR + 0.35)
    if (p <= 0 || p >= 1) return
    const x = edgeAt(t, i)
    for (const r of riders) {
      const [w, h] = LEAF_SIZE[r.leaf]
      const lift = Math.sin(p * Math.PI) * 30
      const lx = x + (r.y - 400) * SLANT + r.behind - lift * 0.6
      f[`leaf-${r.leaf}`] = {
        transform: tf(lx, r.y - lift, 1.36, r.spin * (p - 0.5) * 2, w / 2, h / 2),
        opacity: Math.min(1, Math.sin(p * Math.PI) * 2.2),
      }
    }
  })
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const shot = (i: number) => `<g ${k.n(`shot${i}`)}><image href="${k.src(SHOTS[i])}" width="1280" height="800" preserveAspectRatio="xMidYMid slice"/></g>`
  const layers = TEARS.map((_, i) => {
    const seed = 11 + i * 7
    return `
<clipPath id="${k.ref(`clip${i}`)}"><path ${k.n(`tear${i}`)} d="${tornShape(seed, 16)}"/></clipPath>
<g ${k.n(`lip${i}`)}>
  <path d="${tornShape(seed, 16, 16)}" fill="#1b1a12" opacity="0.32" filter="url(#${k.ref('shade')})"/>
  <path d="${tornShape(seed + 3, 22, 14)}" fill="${PAPER}"/>
  <path d="${tornShape(seed + 3, 22, 14)}" fill="url(#${k.ref('fibre')})" class="mt-overlay" opacity="0.7"/>
</g>
<g clip-path="url(#${k.ref(`clip${i}`)})">${shot(i + 1)}<g ${k.n(`curl${i}`)}><polygon points="${-120},-60 ${60},-60 ${60 + 920 * 0.2},860 ${-120 + 920 * 0.2},860" fill="url(#${k.ref('curl')})"/></g></g>`
  }).join('\n')
  const leaves = LEAVES.map((leaf) => {
    const [w, h] = LEAF_SIZE[leaf]
    return `<g ${k.n(`leaf-${leaf}`)}><image href="${k.src(`leaf-${leaf}`)}" x="5" y="8" width="${w}" height="${h}" opacity="0.35" filter="url(#${k.ref('leafshade')})"/><image href="${k.src(`leaf-${leaf}`)}" width="${w}" height="${h}"/></g>`
  }).join('\n')
  return `
<defs>
  <pattern id="${k.ref('fibre')}" patternUnits="userSpaceOnUse" width="180" height="180"><image href="${k.src('tex-paper')}" width="180" height="180"/></pattern>
  <linearGradient id="${k.ref('curl')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.68" stop-color="#fff" stop-opacity="0.28"/>
    <stop offset="0.75" stop-color="#000" stop-opacity="0.18"/>
    <stop offset="1" stop-color="#000" stop-opacity="0"/>
  </linearGradient>
  <filter id="${k.ref('leafshade')}" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.08  0 0 0 0 0.03  0 0 0 1 0"/><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="${k.ref('shade')}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<rect width="1280" height="800" fill="#c7c38f"/>
${shot(0)}
${layers}
${leaves}
${texture(k, 'tex-paper', { opacity: 0.22, tile: 260, blend: 'soft-light' })}
${vignette(k, 0.32, '#140f05')}
`
}

export const kaleOfTheWildScene: MotionScene = {
  cycle: CYCLE,
  alignLeft: true,
  rest: 6.95,
  fastForward: 1.22,
  grain: 0.16,
  assets: {
    ...TEXTURES,
    key: `${ASSET_ROOT}/kale/key.webp`,
    wasabi: `${ASSET_ROOT}/kale/wasabi.webp`,
    lemon: `${ASSET_ROOT}/kale/lemon.webp`,
    mango: `${ASSET_ROOT}/kale/mango.webp`,
    ...Object.fromEntries(LEAVES.map((leaf) => [`leaf-${leaf}`, `${ASSET_ROOT}/kale/leaf-${leaf}.webp`])),
  },
  frame,
  markup,
}
