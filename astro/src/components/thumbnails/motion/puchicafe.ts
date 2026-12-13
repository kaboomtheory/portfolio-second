/**
 * Púchicafé: "Dawn to dusk."
 *
 * The three roasts are drawn at three times of day: a low morning sun on the
 * light roast, a high orange sun on the medium, a moon on the dark. The card
 * runs that day. Each bag stands on its own wall colour while the sun (then
 * the moon) crosses the sky behind it, the bag's shadow swings with the
 * light, and the next roast slides along the shelf as the light changes.
 */
import { ASSET_ROOT, TEXTURES, ease, lerp, mix, seeded, seg, texture, tf, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const CYCLE = 13.2
const HORIZON = 672
/** Bag size on the card, from the 340 x 761 cut-outs. */
const BAG_W = 294
const BAG_H = 658
const BAG_BASE = 733

/** Roasts in order, with the hold window (start of its slide in, start of its slide out). */
const ROASTS = [
  { key: 'light', in: 0, out: 3.6 },
  { key: 'medium', in: 3.6, out: 7.8 },
  { key: 'dark', in: 7.8, out: 12.0 },
] as const
const SLIDE = 1.2

const SUN_MORNING = '#f1df74'
const SUN_NOON = '#f4a83e'
const MOON = '#e8ebf2'

/** Sun path as keyframes: [time, x, y, radius, colour]. */
const SUN: [number, number, number, number, string][] = [
  [-1.2, 330, 1000, 120, SUN_MORNING],
  [0, 264, 390, 155, SUN_MORNING],
  [3.6, 306, 310, 155, SUN_MORNING],
  [4.8, 840, 196, 104, SUN_NOON],
  [7.8, 900, 186, 104, SUN_NOON],
  [9.0, 1110, 1000, 104, SUN_NOON],
  [12.0, 330, 1000, 120, SUN_MORNING],
  [13.2, 264, 390, 155, SUN_MORNING],
]
const MOON_PATH: [number, number, number][] = [
  [8.2, 930, 1000],
  [9.4, 930, 236],
  [12.0, 960, 220],
  [13.0, 990, 1000],
]

function along<K extends [number, number, number, ...unknown[]]>(t: number, keys: K[]) {
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (t >= a[0] && t <= b[0]) return { a, b, p: ease.inOut(seg(t, a[0], b[0])) }
  }
  const last = keys[keys.length - 1]
  return { a: last, b: last, p: 0 }
}

function frame(t: number): Frame {
  const f: Frame = {}

  // Walls cross-fade with the light.
  const toMedium = ease.inOut(seg(t, 3.6, 3.6 + SLIDE))
  const toDark = ease.inOut(seg(t, 7.8, 7.8 + SLIDE))
  const toLight = ease.inOut(seg(t, 12.0, 12.0 + SLIDE))
  f['wall-medium'] = { opacity: toMedium * (1 - toDark) }
  f['wall-dark'] = { opacity: toDark * (1 - toLight) }

  // Sun.
  const s = along(t, SUN)
  const sx = lerp(s.a[1], s.b[1], s.p)
  const sy = lerp(s.a[2], s.b[2], s.p)
  const sr = lerp(s.a[3], s.b[3], s.p)
  const sc = mix(s.a[4] as string, s.b[4] as string, s.p)
  f.sun = { transform: tf(sx, sy, sr / 100) }
  f['sun-core'] = { fill: sc }
  f['sun-glow'] = { 'stop-color': sc }

  // Moon.
  const m = along(t, MOON_PATH)
  const visibleMoon = t >= 8.2 && t <= 13.0
  const mx = lerp(m.a[1], m.b[1], m.p)
  const my = visibleMoon ? lerp(m.a[2], m.b[2], m.p) : 1000
  f.moon = { transform: tf(mx, my) }

  // The light that lands on the bag: sun by day, moon at night.
  const night = toDark * (1 - toLight)
  const lx = lerp(sx, mx, night)
  const ly = lerp(sy, my, night)
  const up = 1 - Math.min(1, Math.max(0, (ly - 160) / (HORIZON - 160)))

  // Echo the ridges printed on each roast, in two depths of light.
  f.ridges = { transform: tf((lx - 640) * -0.075, 0), opacity: 0.46 + night * 0.24 }
  f.stars = { opacity: night }
  MOTES.forEach((m, i) => {
    const y = 80 + ((m.y - 80 - t * m.speed) % 560 + 560) % 560
    const x = m.x + Math.sin(t * 0.6 + m.sway) * 14
    const near = Math.max(0, 1 - Math.hypot(x - sx, y - sy) / 620)
    f[`mote${i}`] = { cx: x, cy: y, opacity: (0.15 + 0.55 * near) * (1 - night * 0.7) }
  })
  // Bags slide along the shelf: in from the right, out to the left.
  for (const roast of ROASTS) {
    const enter = ease.inOut(seg(t, roast.in, roast.in + SLIDE))
    const leave = ease.inOut(seg(t, roast.out, roast.out + SLIDE))
    let x = lerp(1500, 640, enter) + lerp(0, -860, leave)
    let tilt = (1 - enter) * 5 - leave * 5
    if (roast.key === 'light') {
      // The light roast leaves at 3.6 and comes back in at 12.0.
      const back = ease.inOut(seg(t, 12.0, 12.0 + SLIDE))
      x = t >= 12.0 ? lerp(1500, 640, back) : 640 + lerp(0, -860, leave)
      tilt = t >= 12.0 ? (1 - back) * 5 : -leave * 5
    }
    const onShelf = x > -400 && x < 1700
    f[`bag-${roast.key}`] = { transform: tf(x, BAG_BASE, 1, tilt, BAG_W / 2, BAG_H), display: onShelf ? 'inline' : 'none' }
    // Shadow on the floor, thrown away from the light and longer when it is low.
    const away = Math.max(-1, Math.min(1, (x - lx) / 700))
    f[`shadow-${roast.key}`] = {
      transform: `translate(${Math.round(x + away * 90)} ${BAG_BASE - 4}) skewX(${Math.round(away * -38)}) scale(${(1.1 + (1 - up) * 0.9).toFixed(3)} 1)`,
      opacity: (onShelf ? 1 : 0) * lerp(0.5, 0.3, night),
    }
  }
  return f
}

/** Dust in the light: slow drifting specks, brighter by day. */
const MOTE_RAND = seeded(77)
const MOTES = Array.from({ length: 18 }, () => ({
  x: 120 + MOTE_RAND() * 1040,
  y: 80 + MOTE_RAND() * 560,
  r: 1.6 + MOTE_RAND() * 2.6,
  speed: 10 + MOTE_RAND() * 18,
  sway: MOTE_RAND() * 6.28,
}))

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const bag = (key: string) => `
<g ${k.n(`shadow-${key}`)}><ellipse cx="0" cy="0" rx="${BAG_W * 0.62}" ry="18" fill="#2a160c" filter="url(#${k.ref('shadow')})"/></g>
<g ${k.n(`bag-${key}`)}>
  <image href="${k.src(`bag-${key}`)}" width="${BAG_W}" height="${BAG_H}"/>
  <rect width="${BAG_W}" height="${BAG_H}" rx="10" fill="url(#${k.ref('bagshade')})"/>
  <rect x="${BAG_W * 0.16}" width="${BAG_W * 0.14}" height="${BAG_H}" fill="url(#${k.ref('baggloss')})"/>
  <rect width="${BAG_W}" height="${BAG_H * 0.07}" rx="10" fill="url(#${k.ref('crimp')})"/>
</g>`
  return `
<defs>
  <radialGradient id="${k.ref('sunglow')}" cx="0.5" cy="0.5" r="0.5">
    <stop data-n="sun-glow" offset="0" stop-color="${SUN_MORNING}" stop-opacity="0.55"/>
    <stop offset="1" stop-color="${SUN_MORNING}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${k.ref('moonglow')}" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${MOON}" stop-opacity="0.35"/>
    <stop offset="1" stop-color="${MOON}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${k.ref('wash')}" cx="0.42" cy="0.38" r="0.62">
    <stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
    <stop offset="0.7" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#7a3d12" stop-opacity="0.16"/>
  </radialGradient>
  <linearGradient id="${k.ref('ridgeA')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe7b8"/><stop offset="1" stop-color="#e9a974"/>
  </linearGradient>
  <linearGradient id="${k.ref('ridgeB')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6a3446"/><stop offset="1" stop-color="#2c1420"/>
  </linearGradient>
  <linearGradient id="${k.ref('ridgeC')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3c1b2c"/><stop offset="1" stop-color="#1a0b14"/>
  </linearGradient>
  <linearGradient id="${k.ref('haze')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe9c8" stop-opacity="0"/><stop offset="1" stop-color="#ffe9c8" stop-opacity="0.5"/>
  </linearGradient>
  <linearGradient id="${k.ref('baggloss')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="${k.ref('crimp')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="${k.ref('bagshade')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity="0.12"/>
    <stop offset="0.18" stop-color="#000" stop-opacity="0"/>
    <stop offset="0.85" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.18"/>
  </linearGradient>
  <filter id="${k.ref('shadow')}" x="-60%" y="-300%" width="220%" height="700%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="${k.ref('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <clipPath id="${k.ref('sky')}"><rect width="1280" height="${HORIZON}"/></clipPath>
</defs>
<image href="${k.src('wall-light')}" width="1280" height="800" preserveAspectRatio="none"/>
<image ${k.n('wall-medium')} href="${k.src('wall-medium')}" width="1280" height="800" preserveAspectRatio="none"/>
<image ${k.n('wall-dark')} href="${k.src('wall-dark')}" width="1280" height="800" preserveAspectRatio="none"/>
<g clip-path="url(#${k.ref('sky')})">
  <g ${k.n('stars')} fill="#fff9dc">
    <path d="M210 141l5 21 21 5-21 5-5 21-5-21-21-5 21-5Z M387 286l4 15 15 4-15 4-4 15-4-15-15-4 15-4Z"/>
    <circle cx="325" cy="90" r="4"/><circle cx="123" cy="334" r="3"/><circle cx="1093" cy="123" r="5"/>
  </g>
  <g ${k.n('sun')}>
    <circle r="290" fill="url(#${k.ref('sunglow')})"/>
    <circle ${k.n('sun-core')} r="84" filter="url(#${k.ref('soft')})" opacity="0.9"/>
    <circle r="84" fill="url(#${k.ref('wash')})"/>
  </g>
  <g ${k.n('moon')}>
    <circle r="250" fill="url(#${k.ref('moonglow')})"/>
    <circle r="78" fill="${MOON}" opacity="0.88" filter="url(#${k.ref('soft')})"/>
    <circle r="78" fill="url(#${k.ref('wash')})"/>
    <circle cx="-22" cy="-16" r="13" fill="#c3c8d6" opacity="0.45"/>
    <circle cx="19" cy="17" r="9" fill="#c3c8d6" opacity="0.4"/>
  </g>
  <g ${k.n('ridges')}>
    <path fill="url(#${k.ref('ridgeA')})" opacity=".5" d="M-90 522Q70 382 190 446T440 402T740 424Q822 454 945 356T1370 463V680H-90Z"/>
    <rect y="330" width="1280" height="350" fill="url(#${k.ref('haze')})" opacity="0.55"/>
    <path fill="url(#${k.ref('ridgeB')})" opacity=".58" d="M-90 384Q62 418 203 518T534 507T830 539Q964 583 1100 477T1370 372V680H-90Z"/>
    <rect y="480" width="1280" height="200" fill="url(#${k.ref('haze')})" opacity="0.4"/>
    <path fill="url(#${k.ref('ridgeC')})" opacity=".86" d="M-90 635Q100 541 325 595T717 596T1090 606T1370 497V680H-90Z"/>
  </g>
</g>
${bag('dark')}
${bag('medium')}
${bag('light')}
<g ${k.n('motes')} fill="#fff6dc">${MOTES.map((m, i) => `<circle data-n="mote${i}" r="${m.r}"/>`).join('')}</g>
${texture(k, 'tex-paper', { opacity: 0.45, tile: 240 })}
${texture(k, 'tex-plaster', { opacity: 0.25, tile: 520, blend: 'soft-light' })}
${vignette(k, 0.4, '#1a0d08', 0.5, 0.45)}
`
}

export const puchicafeScene: MotionScene = {
  cycle: CYCLE,
  rest: 3.0,
  fastForward: 1.28,
  grain: 0.2,
  assets: {
    ...TEXTURES,
    'wall-light': `${ASSET_ROOT}/puchicafe/wall-light.webp`,
    'wall-medium': `${ASSET_ROOT}/puchicafe/wall-medium.webp`,
    'wall-dark': `${ASSET_ROOT}/puchicafe/wall-dark.webp`,
    'bag-light': `${ASSET_ROOT}/puchicafe/bag-light.webp`,
    'bag-medium': `${ASSET_ROOT}/puchicafe/bag-medium.webp`,
    'bag-dark': `${ASSET_ROOT}/puchicafe/bag-dark.webp`,
  },
  frame,
  markup,
}
