/**
 * LinkUp: "Plans that come together."
 *
 * LinkUp's identity is a kit of loose geometric parts (rings, arches,
 * quarter circles, mitred brackets, a pendant diamond and a line that links
 * two points). The card makes the name literal: the parts fly in from the
 * edges and link up around the wordmark, the connector draws itself, then the
 * shapes make room while a circle opens on the app in someone's hand, and
 * close back around the logo before they scatter and meet again.
 */
import { ASSET_ROOT, TEXTURES, ease, lerp, seeded, seg, texture, tf, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const CYCLE = 9.6
const WHITE = '#f6f9ff'
const LAVENDER = '#e6d2ff'
const SKY = '#cde2fc'
const INK = '#0b0a14'

const ring = (R: number, w: number, c: string) => `<circle r="${R - w / 2}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const disc = (r: number, c: string) => `<circle r="${r}" fill="${c}"/>`
/** The mitred bracket from the identity, corner at the top right. */
const bracket = (c: string) => `<polygon points="-60,-60 60,-60 60,60 13,107 13,-13 -107,-13" fill="${c}"/>`
const arch = (R: number, r: number, c: string) => `<path d="M ${-R} 0 A ${R} ${R} 0 0 1 ${R} 0 L ${r} 0 A ${r} ${r} 0 0 0 ${-r} 0 Z" fill="${c}"/>`
const quarter = (R: number, r: number, c: string) => `<path d="M ${-R} 0 A ${R} ${R} 0 0 1 0 ${-R} L 0 ${-r} A ${r} ${r} 0 0 0 ${-r} 0 Z" fill="${c}"/>`
const diamond = (s: number, c: string) => `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" transform="rotate(45)" fill="${c}"/>`

interface Part { x: number, y: number, rot?: number, scale?: number, art: string }
const PARTS: Part[] = [
  { x: 40, y: 40, art: disc(150, LAVENDER) },
  { x: 201, y: 365, art: ring(68, 34, WHITE) },
  { x: 520, y: 92, scale: 0.8, art: bracket(WHITE) },
  { x: 108, y: 615, scale: 0.72, art: bracket(LAVENDER) },
  { x: 360, y: 652, art: disc(48, INK) },
  { x: 398, y: 728, art: disc(26, LAVENDER) },
  { x: 967, y: 185, art: arch(112, 62, LAVENDER) },
  { x: 967, y: 228, art: disc(50, SKY) },
  { x: 1083, y: 436, art: diamond(104, WHITE) },
  { x: 770, y: 660, art: quarter(92, 46, WHITE) },
  { x: 862, y: 660, art: quarter(92, 46, LAVENDER) },
  { x: 862, y: 752, rot: -90, art: quarter(92, 46, SKY) },
  { x: 1270, y: 820, art: disc(210, SKY) },
  { x: 590, y: 840, art: arch(120, 64, LAVENDER) },
  { x: 818, y: 64, art: disc(24, SKY) },
]
/** The connector (line, end ring and arrow) and the pendant's thread draw on rather than fly. */
const CONNECTOR = { x0: 150, y0: 112, x1: 300, ring: 18, drop: 62 }
const PENDANT = { x: 1083, top: -10, bottom: 364 }

const rand = seeded(42)
const SCATTER = PARTS.map((p) => {
  const ang = Math.atan2(p.y - 400, p.x - 640) + (rand() - 0.5) * 0.9
  const dist = 380 + rand() * 260
  return { dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist, spin: (rand() - 0.5) * 220, phase: rand() * 6.28 }
})

const PHOTO = { x: 640, y: 400, r: 311 }

function frame(t: number): Frame {
  const f: Frame = {}
  const open = ease.inOut(seg(t, 3.2, 3.95)) * (1 - ease.inOut(seg(t, 6.1, 6.85)))
  PARTS.forEach((p, i) => {
    const s = SCATTER[i]
    const arrive = ease.outBack(seg(t, 0.06 * i, 0.06 * i + 0.95), 1.3)
    const leave = ease.in(seg(t, 8.5 + 0.025 * i, 9.2 + 0.025 * i))
    const away = 1 - arrive + leave
    // Make room for the photo: push out from the middle.
    const pendant = p.x === PENDANT.x
    const pushX = pendant ? 0 : (p.x - 640) * 0.21 * open
    const pushY = pendant ? 0 : (p.y - 400) * 0.52 * open
    const bob = pendant ? 0 : Math.sin(t * 1.4 + s.phase) * 4
    f[`p${i}`] = {
      transform: tf(p.x + s.dx * away + pushX, p.y + s.dy * away + pushY + bob, (p.scale ?? 1) * (1 - 0.25 * away), (p.rot ?? 0) + s.spin * away),
      opacity: Math.min(1, (1 - away) * 3),
    }
  })

  const draw = ease.inOut(seg(t, 0.9, 1.5)) * (1 - ease.in(seg(t, 8.6, 9.0)))
  const len = CONNECTOR.x1 - CONNECTOR.x0
  f.link = { 'stroke-dashoffset': len * (1 - draw) }
  f.drop = { 'stroke-dashoffset': CONNECTOR.drop * (1 - ease.inOut(seg(t, 1.3, 1.7)) * (1 - ease.in(seg(t, 8.6, 8.9)))) }
  f.arrow = { opacity: seg(t, 1.6, 1.72) * (1 - seg(t, 8.6, 8.7)) }
  f.knot = { transform: tf(CONNECTOR.x1 + CONNECTOR.ring, CONNECTOR.y0, ease.outBack(seg(t, 1.4, 1.75), 2) * (1 - ease.in(seg(t, 8.5, 8.8)))) }
  const thread = ease.out(seg(t, 0.4, 1.1)) * (1 - ease.in(seg(t, 8.8, 9.3)))
  f.thread = { 'stroke-dashoffset': (PENDANT.bottom - PENDANT.top) * (1 - thread) }

  f.logo = { transform: tf(640, 400, lerp(1.46, 0.68, open)), opacity: 1 - open }
  f.window = { r: PHOTO.r * open }
  f.far = { transform: tf(Math.sin(t * 0.5) * 10 - open * 20, Math.cos(t * 0.4) * 8) }
  f.rim = { r: PHOTO.r * open + 7, opacity: open > 0.01 ? 1 : 0 }
  f.photo = { transform: tf(PHOTO.x, PHOTO.y, lerp(1.25, 1.06, open) + 0.02 * seg(t, 3.9, 6.1), 0, 320, 320) }
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const len = CONNECTOR.x1 - CONNECTOR.x0
  const thread = PENDANT.bottom - PENDANT.top
  return `
<defs>
  <radialGradient id="${k.ref('field')}" cx="0.5" cy="0.45" r="0.8">
    <stop offset="0" stop-color="#6658ff"/>
    <stop offset="1" stop-color="#4c3ff0"/>
  </radialGradient>
  <clipPath id="${k.ref('window')}"><circle ${k.n('window')} cx="${PHOTO.x}" cy="${PHOTO.y}"/></clipPath>
  <linearGradient id="${k.ref('key')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.12"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#140c6e" stop-opacity="0.2"/>
  </linearGradient>
  <filter id="${k.ref('cast')}" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#160e78" flood-opacity="0.42"/></filter>
  <filter id="${k.ref('lift')}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#1c1470" flood-opacity="0.35"/></filter>
</defs>
<rect width="1280" height="800" fill="url(#${k.ref('field')})"/>
<rect width="1280" height="800" fill="url(#${k.ref('key')})"/>
<g ${k.n('far')} fill="none" stroke="#8f86ff" opacity="0.5">
  <circle cx="1010" cy="560" r="250" stroke-width="56"/>
  <circle cx="300" cy="160" r="190" stroke-width="2"/>
  <circle cx="300" cy="160" r="150" stroke-width="2"/>
  <path d="M 520 820 A 240 240 0 0 1 1000 820" stroke-width="40"/>
</g>
${texture(k, 'tex-stock', { opacity: 0.4, tile: 200 })}
<line ${k.n('thread')} x1="${PENDANT.x}" y1="${PENDANT.top}" x2="${PENDANT.x}" y2="${PENDANT.bottom}" stroke="${WHITE}" stroke-width="12" stroke-dasharray="${thread}"/>
<circle ${k.n('rim')} cx="${PHOTO.x}" cy="${PHOTO.y}" fill="${WHITE}" filter="url(#${k.ref('lift')})"/>
<g clip-path="url(#${k.ref('window')})">
  <g ${k.n('photo')}><image href="${k.src('photo')}" width="640" height="640"/></g>
</g>
<g filter="url(#${k.ref('cast')})">
${PARTS.map((p, i) => `<g ${k.n(`p${i}`)}>${p.art}</g>`).join('\n')}
</g>
<g stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none">
  <line ${k.n('link')} x1="${CONNECTOR.x0}" y1="${CONNECTOR.y0}" x2="${CONNECTOR.x1}" y2="${CONNECTOR.y0}" stroke-dasharray="${len}"/>
  <line ${k.n('drop')} x1="${CONNECTOR.x0}" y1="${CONNECTOR.y0}" x2="${CONNECTOR.x0}" y2="${CONNECTOR.y0 + CONNECTOR.drop}" stroke-dasharray="${CONNECTOR.drop}"/>
  <path ${k.n('arrow')} d="M ${CONNECTOR.x0 - 16} ${CONNECTOR.y0 + CONNECTOR.drop - 16} L ${CONNECTOR.x0} ${CONNECTOR.y0 + CONNECTOR.drop} L ${CONNECTOR.x0 + 16} ${CONNECTOR.y0 + CONNECTOR.drop - 16}" stroke-linejoin="round"/>
  <g ${k.n('knot')}><circle r="${CONNECTOR.ring}"/></g>
</g>
<g ${k.n('logo')}><image href="${k.src('logo')}" x="-210" y="-52" width="420" height="104" filter="url(#${k.ref('cast')})"/></g>
${vignette(k, 0.35, '#1d1580')}
`
}

export const linkupScene: MotionScene = {
  cycle: CYCLE,
  rest: 2.75,
  fastForward: 1.16,
  grain: 0.1,
  assets: {
    ...TEXTURES,
    logo: `${ASSET_ROOT}/linkup/logo.webp`,
    photo: `${ASSET_ROOT}/linkup/phone.webp`,
  },
  frame,
  markup,
}
