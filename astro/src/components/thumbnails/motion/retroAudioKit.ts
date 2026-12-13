/**
 * Victor Retro Audio Kit: "Lunchbox, then unboxing."
 *
 * The kit's packaging is a patchwork of colour tiles, so the tiles are the
 * cut. The card opens on the tin lunchbox and speaker in warm light, with a
 * glint running across the tin and the speaker's light ring breathing. The
 * box's patchwork then tiles over the frame in a diagonal wave and clears to
 * reveal the open gift box, the camera pulling back from the tiled lid, before
 * the tiles wave back to the lunchbox.
 *
 * The photography lives in Sanity (it is not in the repo), so the images load
 * from the Sanity CDN at a card-sized width.
 */
import { TEXTURES, ease, lerp, seeded, seg, texture, tf, vignette, wrap } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const CYCLE = 10.6
/** Tile colours sampled from the gift box lid. */
const PATCHWORK = ['#e3675f', '#5b4441', '#e9dd99', '#ecf5f3', '#d9ca8d', '#d98d7a', '#edd2b2', '#b37668', '#7bccbd', '#3a2326']
const COLS = 8
const ROWS = 5
const CELL = 160
/** Tile waves: when each starts covering, and when it starts clearing. */
const WAVES = [
  { cover: 4.2, clear: 5.15 },
  { cover: 8.55, clear: 9.5 },
]
const STAGGER = 0.62
const POP = 0.3

const rand = seeded(1901)
const TILE_COLORS = Array.from({ length: COLS * ROWS }, () => PATCHWORK[Math.floor(rand() * PATCHWORK.length)])

/** Lunchbox photo (3000 x 2417) laid 1280 wide, lifted so the tin sits mid-frame. */
const LUNCH = { y: -150, w: 1280, h: 1031 }
/** The speaker's light ring and the tin's front face, in card space. */
const RING = { x: 962, y: 290, rx: 92, ry: 10 }
const TIN = { x: 196, y: 156, w: 588, h: 540 }
/** Gift box photo (square) laid 1280 wide. */
const GIFT = { y: -230, size: 1280 }

function tileScale(t: number, col: number, row: number) {
  const d = ((col + row * 0.85) / (COLS + ROWS * 0.85)) * STAGGER
  let s = 0
  for (const w of WAVES) {
    const on = ease.out(seg(t, w.cover + d, w.cover + d + POP))
    const off = ease.in(seg(t, w.clear + d, w.clear + d + POP))
    s = Math.max(s, on * (1 - off))
  }
  return s
}

function frame(t: number): Frame {
  const f: Frame = {}
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const s = tileScale(t, col, row)
      f[`t${row}-${col}`] = { transform: `translate(${col * CELL + CELL / 2} ${row * CELL + CELL / 2}) scale(${s.toFixed(3)})` }
    }
  }
  // Gift box shows between the two waves.
  const gift = t >= WAVES[0].clear && t < WAVES[1].clear
  f.gift = { display: gift ? 'inline' : 'none' }
  f.lunch = { display: gift ? 'none' : 'inline' }

  // Lunchbox: slow push-in across its whole time on screen.
  const lunchT = wrap(t - WAVES[1].clear, CYCLE) / (CYCLE - (WAVES[1].clear - WAVES[0].clear) + 0.6)
  f.lunchCam = { transform: tf(560, 400, lerp(1, 1.07, ease.inOutSine(lunchT)), 0, 560, 400) }
  // Glint across the tin, once per visit.
  const g = seg(t, 1.6, 2.9)
  f.glint = { transform: tf(lerp(TIN.x - 260, TIN.x + TIN.w + 60, ease.inOut(g)), 0, 1, 0), opacity: Math.sin(g * Math.PI) }
  // The speaker's light ring breathes.
  f.ring = { opacity: 0.35 + 0.25 * Math.sin(t / CYCLE * Math.PI * 8) }

  // Gift box: pull back from the tiled lid.
  const giftT = seg(t, WAVES[0].clear, WAVES[1].clear + 0.4)
  const pull = ease.inOut(giftT)
  f.giftCam = { transform: tf(640, 400, lerp(1.55, 1.04, pull), lerp(3, 0, pull), lerp(790, 640, pull), lerp(170, 420, pull)) }
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const tiles = []
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      tiles.push(`<g ${k.n(`t${row}-${col}`)}>`
        + `<rect x="${-CELL / 2 + 6}" y="${-CELL / 2 + 10}" width="${CELL}" height="${CELL}" fill="#140a06" opacity="0.45" filter="url(#${k.ref('tileshadow')})"/>`
        + `<rect x="${-CELL / 2 - 0.5}" y="${-CELL / 2 - 0.5}" width="${CELL + 1}" height="${CELL + 1}" fill="${TILE_COLORS[row * COLS + col]}"/>`
        + `<rect x="${-CELL / 2 - 0.5}" y="${-CELL / 2 - 0.5}" width="${CELL + 1}" height="${CELL + 1}" fill="url(#${k.ref('tilepaper')})" class="mt-overlay" opacity="0.7"/>`
        + `<rect x="${-CELL / 2 - 0.5}" y="${-CELL / 2 - 0.5}" width="${CELL + 1}" height="${CELL + 1}" fill="url(#${k.ref('tilelight')})"/>`
        + '</g>')
    }
  }
  return `
<defs>
  <pattern id="${k.ref('tilepaper')}" patternUnits="userSpaceOnUse" width="160" height="160"><image href="${k.src('tex-stock')}" width="160" height="160"/></pattern>
  <linearGradient id="${k.ref('tilelight')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/>
  </linearGradient>
  <filter id="${k.ref('tileshadow')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
  <linearGradient id="${k.ref('glint')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff6e0" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#fff6e0" stop-opacity="0.32"/>
    <stop offset="1" stop-color="#fff6e0" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="${k.ref('tin')}"><rect x="${TIN.x}" y="${TIN.y}" width="${TIN.w}" height="${TIN.h}" rx="34"/></clipPath>
  <filter id="${k.ref('ringblur')}" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<rect width="1280" height="800" fill="#2f2014"/>
<g ${k.n('lunch')}>
  <g ${k.n('lunchCam')}>
    <image href="${k.src('lunchbox')}" x="0" y="${LUNCH.y}" width="${LUNCH.w}" height="${LUNCH.h}" preserveAspectRatio="xMidYMid slice"/>
    <ellipse ${k.n('ring')} cx="${RING.x}" cy="${RING.y}" rx="${RING.rx}" ry="${RING.ry}" fill="#7fe9e4" class="mt-screen" filter="url(#${k.ref('ringblur')})"/>
    <g clip-path="url(#${k.ref('tin')})">
      <g transform="rotate(18 ${TIN.x + TIN.w / 2} ${TIN.y + TIN.h / 2})">
        <rect ${k.n('glint')} x="0" y="-200" width="150" height="1200" fill="url(#${k.ref('glint')})"/>
      </g>
    </g>
  </g>
</g>
<g ${k.n('gift')}>
  <rect width="1280" height="800" fill="#1d7f83"/>
  <g ${k.n('giftCam')}>
    <image href="${k.src('giftbox')}" x="0" y="${GIFT.y}" width="${GIFT.size}" height="${GIFT.size}" preserveAspectRatio="xMidYMid slice"/>
  </g>
</g>
${tiles.join('')}
${texture(k, 'tex-paper', { opacity: 0.16, tile: 260, blend: 'soft-light' })}
${vignette(k, 0.38, '#140a04')}
`
}

const SANITY = 'https://cdn.sanity.io/images/ns0czoug/production'

export const retroAudioKitScene: MotionScene = {
  cycle: CYCLE,
  rest: 1.65,
  fastForward: 1.15,
  grain: 0.14,
  assets: {
    ...TEXTURES,
    lunchbox: `${SANITY}/50ea6a0a5ed210f955530b15da068a8b328d37e4-3000x2417.webp?w=1600&q=78`,
    giftbox: `${SANITY}/601a134d8e2044559fee3398be1d2fa89e7e08bc-2500x2500.webp?w=1400&q=78`,
  },
  frame,
  markup,
}
