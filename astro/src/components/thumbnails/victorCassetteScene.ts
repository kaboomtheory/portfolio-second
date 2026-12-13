/**
 * Victor cassette speaker thumbnail: one motion study, shared by the card
 * component and the preview renderer (design/victor-cassette/preview).
 *
 * The scene is the 1280 x 800 layer stack from design/victor-cassette/README.md.
 * `sceneAt(clock)` turns a clock in seconds into a plain state, `buildMarkup`
 * writes the SVG for a state, and `applyState` patches a mounted SVG to a new
 * state. Everything is a pure function of the clock, so the loop always lands
 * back on the resting frame.
 *
 * Timeline (seconds on the clock):
 *   -2.4 .. -0.6  intro: tape pays out of the cassette, the staff draws on,
 *                 the notes pop in (only when the card scrolls into view)
 *   -0.6 ..  0    rest
 *    0   ..  5.6  play: press-play click, tape runs, notes ride
 *                 the staff out of the cassette, rings ripple
 *    5.6 ..  7.2  rest, then the cycle repeats
 */

// No imports, so Node can run this file directly for the preview render.

export const INTRO_START = -2.4
export const INTRO_DURATION = 1.8
export const PLAY_DURATION = 5.6
export const CYCLE_DURATION = 7.2
/** Clock speed while the card is hovered or focused. */
export const FAST_FORWARD = 2.4

/**
 * Move the clock on by `dt` seconds at `speed`. With `hurry` set (hover or
 * focus), a rest between plays is skipped. The rest frame is the same at
 * both ends of a rest, so the skip does not show.
 */
export function advanceClock(clock: number, dt: number, speed: number, hurry: boolean) {
  let next = clock
  if (hurry && next >= 0 && next % CYCLE_DURATION >= PLAY_DURATION) {
    next = Math.ceil(next / CYCLE_DURATION) * CYCLE_DURATION
  }
  return next + dt * speed
}

const TAU = Math.PI * 2
/** Light lines and rings, from the warm light in the Victor product photography. */
const LIGHT = '#fff3df'
/** Tape colours, sampled from the stripes on the speaker's own label. */
const STRIPE_COLORS = ['#f4bf5f', '#ec5544', '#322e32', '#70b4b8', '#9a4537']
/** The glowing note colours from the Victor key art. */
const NOTE_COLORS = { gold: '#ffd36b', coral: '#ff7d66', sky: '#7fd6f5' }
const SIDES = [1, -1] as const
const RING_COUNT = 12
/** Notes that ride each staff, with their place on it (in staff steps). */
/** Motes of light at rest, in scene units. */
const MOTES = [
  { near: false, x: 420, y: 120, r: 7, opacity: 0.5 },
  { near: false, x: 930, y: 90, r: 5, opacity: 0.45 },
  { near: false, x: 1040, y: 300, r: 9, opacity: 0.35 },
  { near: false, x: 300, y: 560, r: 6, opacity: 0.4 },
  { near: false, x: 860, y: 640, r: 4, opacity: 0.45 },
  { near: false, x: 560, y: 70, r: 4, opacity: 0.5 },
  { near: true, x: 70, y: 110, r: 30, opacity: 0.32 },
  { near: true, x: 1215, y: 690, r: 38, opacity: 0.26 },
  { near: true, x: 1190, y: 120, r: 18, opacity: 0.3 },
]
const RIDERS = [
  { pitch: -1, pair: false, offset: 0, color: NOTE_COLORS.coral },
  { pitch: 1.5, pair: false, offset: 1 / 3, color: NOTE_COLORS.sky },
  { pitch: 0, pair: true, offset: 2 / 3, color: NOTE_COLORS.gold },
]

export interface SceneState {
  /** 0 before the intro, 1 once the scene has settled. */
  intro: number
  /** Play envelope, 0 at rest. */
  power: number
  /** `tape` is where the gleam is along the stripe, 0 to 1. */
  stripes: { side: number, k: number, d: string, reveal: number, tape: number }[]
  tapeOpacity: number
  staff: { side: number, j: number, d: string, reveal: number }[]
  rings: { side: number, j: number, r: number, opacity: number }[]
  notes: { key: string, pair: boolean, color: string, x: number, y: number, angle: number, scale: number }[]
  riders: { key: string, pair: boolean, color: string, x: number, y: number, angle: number, scale: number, opacity: number }[]
  shadow: { scaleX: number, opacity: number }
  product: { x: number, y: number, angle: number, scale: number }
  /** Light motes at two depths; `near` ones sit in front of the speaker. */
  motes: { key: string, near: boolean, x: number, y: number, r: number, opacity: number }[]
  backdrop: { x: number, y: number }
}

// ---------------------------------------------------------------- easing

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => {
  const v = clamp01(x)
  return v * v * (3 - 2 * v)
}
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3
const backOut = (x: number) => {
  const v = clamp01(x)
  const c = 1.9
  return 1 + (c + 1) * (v - 1) ** 3 + c * (v - 1) ** 2
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** A decaying beat, two per second while playing. */
const kick = (x: number) => {
  const f = x - Math.floor(x)
  return Math.exp(-6 * f) * Math.sin(Math.PI * Math.min(f * 3, 1))
}
/** The dip when the play key goes down, over the first 0.38 s. */
const click = (t: number) => {
  const d = t / 0.38
  return d > 0 && d < 1 ? Math.sin(Math.PI * d) * Math.sqrt(1 - d) : 0
}

const envelope = (tp: number) => smooth(tp / 0.7) * smooth((PLAY_DURATION - tp) / 0.9)

/** Integral of the envelope from 0 to t (Simpson, 32 steps). */
function integral(t: number) {
  const x = Math.max(0, Math.min(t, PLAY_DURATION))
  if (x === 0) return 0
  const n = 32
  const h = x / n
  let sum = envelope(0) + envelope(x)
  for (let i = 1; i < n; i++) sum += envelope(i * h) * (i % 2 ? 4 : 2)
  return (sum * h) / 3
}
const FULL_RUN = integral(PLAY_DURATION)
/** 0 to 1 across one play: how far the tape has run. Speeds up and slows down with the envelope. */
const run = (tp: number) => integral(tp) / FULL_RUN

// ---------------------------------------------------------------- geometry

const fmt = (n: number) => String(Math.round(n * 100) / 100)

function stripePath(k: number, x: number, y: number) {
  const d = k * 43 - 86
  const y0 = 55 + d
  return `M-100 ${fmt(y0)}H${fmt(x - 200)}C${fmt(x - 5 + d * 0.55)} ${fmt(y0)} ${fmt(x - 6 + d * 0.64)} ${fmt(y + d)} ${fmt(x + 166)} ${fmt(y + d)}H735`
}

type Cubic = [number, number, number, number, number, number, number, number]

function staffCubic(j: number, bend: number): Cubic {
  const d = j * 12
  return [80, 88 + d, 372, 40 + d, 491, 205 + d + bend, 732, 116 + d]
}
const cubicPath = (c: Cubic) => `M${fmt(c[0])} ${fmt(c[1])}C${c.slice(2).map(fmt).join(' ')}`

function cubicAt(c: Cubic, t: number) {
  const m = 1 - t
  const a = m * m * m
  const b = 3 * m * m * t
  const e = 3 * m * t * t
  const f = t * t * t
  return {
    x: a * c[0] + b * c[2] + e * c[4] + f * c[6],
    y: a * c[1] + b * c[3] + e * c[5] + f * c[7],
    dx: 3 * m * m * (c[2] - c[0]) + 6 * m * t * (c[4] - c[2]) + 3 * t * t * (c[6] - c[4]),
    dy: 3 * m * m * (c[3] - c[1]) + 6 * m * t * (c[5] - c[3]) + 3 * t * t * (c[7] - c[5]),
  }
}

function cubicLength(c: Cubic) {
  let len = 0
  let prev = cubicAt(c, 0)
  for (let i = 1; i <= 48; i++) {
    const p = cubicAt(c, i / 48)
    len += Math.hypot(p.x - prev.x, p.y - prev.y)
    prev = p
  }
  return len
}

/** Rest lengths, for drawing paths on with a dash. */
const STRIPE_LENGTH = [0, 1, 2, 3, 4].map((k) => {
  const d = k * 43 - 86
  const x = 414
  const y = -205
  return (x - 200 + 100) + cubicLength([x - 200, 55 + d, x - 5 + d * 0.55, 55 + d, x - 6 + d * 0.64, y + d, x + 166, y + d]) + (735 - x - 166)
})
const STAFF_LENGTH = [-2, -1, 0, 1, 2].map((j) => cubicLength(staffCubic(j, 0)))

/** Local side coordinates to scene coordinates. The left side is turned 180 degrees about the centre. */
const toScene = (side: number, x: number, y: number) =>
  side === 1 ? { x: 640 + x, y: 400 + y } : { x: 640 - x, y: 400 - y }

// ---------------------------------------------------------------- state

/**
 * The scene at a clock time. Pass `INTRO_START` for the packed frame before
 * the intro, and anything from -0.6 to 0 (or the rest of a cycle) for the
 * resting frame.
 */
export function sceneAt(clock: number): SceneState {
  let intro = 1
  let tp = -1
  if (clock < INTRO_START + INTRO_DURATION) {
    intro = clamp01((clock - INTRO_START) / INTRO_DURATION)
  } else if (clock >= 0) {
    const c = clock % CYCLE_DURATION
    if (c < PLAY_DURATION) tp = c
  }

  const playing = tp >= 0
  const p = playing ? envelope(tp) : 0
  const b = playing ? kick(tp * 2) * p : 0
  const r = playing ? run(tp) : 0
  // Press play: the click lands at the start of each play, and on the intro.
  const press = playing ? click(tp) : intro < 1 ? click(intro * INTRO_DURATION - 0.1) : 0
  const sway = playing ? Math.sin((TAU * tp) / 2.8) : 0
  const swayCos = playing ? Math.cos((TAU * tp) / 2.8) : 1

  // Tape: the stripes pay out on the intro, then flex while the tape runs.
  const stripes: SceneState['stripes'] = []
  for (const side of SIDES) {
    const phase = (TAU * tp) / 2.8
    const y = -205 + p * (34 * Math.sin(phase + side * 1.3) + 14 * b)
    const x = 414 + p * 26 * Math.sin(phase + side * 1.9)
    for (let k = 0; k < 5; k++) {
      stripes.push({
        side,
        k,
        d: stripePath(k, x, y),
        reveal: easeOut((intro - Math.abs(k - 2) * 0.05) / 0.55),
        // A gleam runs out along the tape, four times per play.
        tape: (r * 4 + k * 0.04) % 1,
      })
    }
  }

  // Staff: draws on just behind the tape, then hums while playing.
  const staff: SceneState['staff'] = []
  const bendFor = (side: number) => p * (18 * Math.sin((TAU * tp) / 1.4 + side) + 10 * b)
  for (const side of SIDES) {
    for (let j = -2; j <= 2; j++) {
      staff.push({
        side,
        j,
        d: cubicPath(staffCubic(j, bendFor(side))),
        reveal: easeOut((intro - 0.28 - Math.abs(j) * 0.04) / 0.45),
      })
    }
  }

  // Rings: open out on the intro, then ripple outward with the tape.
  const rings: SceneState['rings'] = []
  const ripple = 10 * 6 * r
  for (const side of SIDES) {
    for (let j = 0; j < RING_COUNT; j++) {
      const open = smooth((intro - 0.12 - j * 0.025) / 0.3)
      const base = (j * 10 + ripple) % (RING_COUNT * 10)
      const radius = 129 + base + 5 * b - (1 - open) * 14
      const edge = Math.min(1, base / 14, (RING_COUNT * 10 - base) / 14)
      rings.push({ side, j, r: radius, opacity: 0.24 * open * lerp(1, edge, smooth(p * 3)) })
    }
  }

  // Resting notes bob to the beat.
  const pop = (i: number) => backOut((intro - 0.55 - i * 0.08) / 0.3)
  const notes: SceneState['notes'] = []
  SIDES.forEach((side, i) => {
    const v = sway * p * side
    const right = side === 1
    notes.push({
      key: `pair-${i}`,
      pair: true,
      color: right ? NOTE_COLORS.sky : NOTE_COLORS.gold,
      x: right ? 1084 : 155,
      y: (right ? 560 : 245) + v * 22,
      angle: (right ? 16 : -16.6) + v * 8,
      scale: (1.05 + b * 0.12) * pop(i * 2),
    })
    notes.push({
      key: `single-${i}`,
      pair: false,
      color: right ? NOTE_COLORS.gold : NOTE_COLORS.coral,
      x: right ? 1175 : 235,
      y: (right ? 482 : 154) - v * 15,
      angle: (right ? 23.5 : 12.6) - v * 6,
      scale: (0.8 + 0.21 * b) * pop(i * 2 + 1),
    })
  })

  // Riders: small notes carried out of the cassette along each staff.
  const riders: SceneState['riders'] = []
  for (const side of SIDES) {
    const centre = staffCubic(0, bendFor(side))
    RIDERS.forEach((rider, i) => {
      const q = (r * 2 + rider.offset) % 1
      const at = cubicAt(centre, 0.42 + 0.58 * q)
      const local = { x: at.x, y: at.y - rider.pitch * 12 }
      const scene = toScene(side, local.x, local.y)
      let tilt = (Math.atan2(at.dy, at.dx) * 180) / Math.PI
      if (tilt > 90) tilt -= 180
      if (tilt < -90) tilt += 180
      const fade = Math.min(1, q / 0.12, (1 - q) / 0.18)
      riders.push({
        key: `${side === 1 ? 'r' : 'l'}${i}`,
        pair: rider.pair,
        color: rider.color,
        x: scene.x,
        y: scene.y,
        angle: tilt * 0.6,
        scale: (rider.pair ? 0.46 : 0.52) * (1 + 0.12 * b),
        opacity: clamp01(fade) * smooth(p * 2.5),
      })
    })
  }

  // Product: dips on the click, lifts and sways while playing.
  const product = {
    x: 640 + 8 * sway * p,
    y: 408 - 14 * p + 5 * swayCos * p - 6 * b + 7 * press,
    angle: -8.31 + p * 2 * sway + 1.2 * b,
    scale: 0.525 * (1 + 0.03 * p + 0.015 * b - 0.012 * press),
  }

  // Motes of light drift in the warm air; the near ones move further, for depth.
  const motes = MOTES.map((m, i) => {
    const drift = p * Math.sin((TAU * tp) / 2.8 + i * 1.7)
    const lift = p * Math.sin((TAU * tp) / 5.6 + i)
    return {
      key: `${i}`,
      near: m.near,
      x: m.x + drift * (m.near ? 16 : 7),
      y: m.y - lift * (m.near ? 24 : 10),
      r: m.r * (1 + 0.08 * b),
      opacity: m.opacity * smooth((intro - 0.4 - i * 0.03) / 0.4) * (1 + 0.25 * p * Math.sin((TAU * tp) / 1.4 + i)),
    }
  })

  return {
    intro,
    power: p,
    stripes,
    tapeOpacity: 0.16 * smooth(p * 2),
    staff,
    rings,
    notes,
    riders,
    shadow: { scaleX: 1 - 0.1 * p + 0.05 * press, opacity: 1 - 0.25 * p + 0.15 * press },
    product,
    motes,
    // The wall drifts a touch against the speaker while it plays.
    backdrop: { x: -6 * sway * p, y: 4 * p * swayCos },
  }
}

// ---------------------------------------------------------------- markup

type Attrs = Record<string, string>

const transform = (x: number, y: number, angle: number, scale: number) =>
  `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(angle)}) scale(${fmt(scale)})`
const dash = (length: number, reveal: number): Attrs =>
  reveal >= 1
    ? { 'stroke-dasharray': 'none', 'stroke-dashoffset': '0' }
    : { 'stroke-dasharray': `${fmt(length)} ${fmt(length + 2)}`, 'stroke-dashoffset': fmt(length * (1 - reveal)) }
const GLEAM = 80
const hidden = (on: boolean): Attrs => ({ visibility: on ? 'visible' : 'hidden' })

/** Every attribute that moves, keyed by the element's data-k. */
export function dynamicAttributes(s: SceneState): Record<string, Attrs> {
  const out: Record<string, Attrs> = {}
  for (const st of s.stripes) {
    out[`stripe-${st.side}-${st.k}`] = { d: st.d, ...dash(STRIPE_LENGTH[st.k], st.reveal), ...hidden(st.reveal > 0) }
    const length = STRIPE_LENGTH[st.k]
    out[`tape-${st.side}-${st.k}`] = {
      d: st.d,
      'stroke-dasharray': `${GLEAM} ${fmt(length + 200)}`,
      'stroke-dashoffset': fmt(GLEAM - st.tape * (length + GLEAM)),
    }
  }
  for (const side of SIDES) out[`tape-${side}`] = { opacity: fmt(s.tapeOpacity), ...hidden(s.tapeOpacity > 0.005) }
  for (const st of s.staff) {
    out[`staff-${st.side}-${st.j}`] = { d: st.d, ...dash(STAFF_LENGTH[st.j + 2], st.reveal), ...hidden(st.reveal > 0) }
  }
  for (const ring of s.rings) {
    out[`ring-${ring.side}-${ring.j}`] = { r: fmt(ring.r), 'stroke-opacity': fmt(ring.opacity) }
  }
  for (const n of s.notes) out[`note-${n.key}`] = { transform: transform(n.x, n.y, n.angle, n.scale), ...hidden(n.scale > 0.01) }
  for (const n of s.riders) {
    out[`rider-${n.key}`] = {
      transform: transform(n.x, n.y, n.angle, n.scale),
      opacity: fmt(n.opacity),
      ...hidden(n.opacity > 0.01),
    }
  }
  out.shadow = {
    transform: `translate(645 722) scale(${fmt(s.shadow.scaleX)} 1) translate(-645 -722)`,
    opacity: fmt(s.shadow.opacity),
  }
  const pr = s.product
  out.product = { transform: `${transform(pr.x, pr.y, pr.angle, pr.scale)} translate(-790 -498)` }
  out.backdrop = { transform: `translate(${fmt(s.backdrop.x)} ${fmt(s.backdrop.y)}) translate(640 400) scale(1.03) translate(-640 -400)` }
  for (const m of s.motes) {
    out[`mote-${m.key}`] = { cx: fmt(m.x), cy: fmt(m.y), r: fmt(m.r), opacity: fmt(m.opacity), ...hidden(m.opacity > 0.01) }
  }
  return out
}

const attrString = (a: Attrs) => Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('')
const el = (tag: string, key: string, dyn: Record<string, Attrs>, rest: string, inner?: string) =>
  `<${tag} data-k="${key}"${attrString(dyn[key])}${rest}${inner === undefined ? '/>' : `>${inner}</${tag}>`}`

const SINGLE_NOTE = '<ellipse rx="14" ry="10.08" transform="rotate(-18.33)"/><rect x="6" y="-49" width="7" height="49"/><path d="M12 -49C14 -37 40 -37 23 -15C28 -30 14 -27 12 -31Z"/>'
const PAIR_NOTE = '<ellipse rx="14" ry="10.08" transform="rotate(-18.33)"/><rect x="6" y="-49" width="7" height="49"/><g transform="translate(34 -6)"><ellipse rx="14" ry="10.08" transform="rotate(-18.33)"/><rect x="6" y="-49" width="7" height="49"/></g><path d="M6 -49L47 -56V-42L6 -35Z"/>'
/**
 * The inner markup of a `<svg viewBox="0 0 1280 800">` for one state.
 * `id` keeps gradient ids unique when the scene appears more than once.
 */
export function buildMarkup(s: SceneState, options: { speakerHref: string, backdropHref: string, id: string }) {
  const dyn = dynamicAttributes(s)
  const { id } = options
  const parts: string[] = []
  parts.push(
    '<defs>',
    `<radialGradient id="${id}-mote"><stop stop-color="#fff4dc" stop-opacity=".95"/><stop offset=".45" stop-color="#fff4dc" stop-opacity=".45"/><stop offset="1" stop-color="#fff4dc" stop-opacity="0"/></radialGradient>`,
    `<filter id="${id}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" result="soft"/><feMerge><feMergeNode in="soft"/><feMergeNode in="soft"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    `<radialGradient id="${id}-shade"><stop stop-color="#3a1f0c" stop-opacity=".42"/><stop offset="1" stop-color="#401206" stop-opacity="0"/></radialGradient>`,
    // Depth: the tape ribbons cast a soft shadow on the wall, the far rings sit slightly out of focus.
    `<filter id="${id}-cast" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1360" height="880"><feColorMatrix type="matrix" values="0 0 0 0 .16  0 0 0 0 .07  0 0 0 0 .02  0 0 0 .6 0"/><feGaussianBlur stdDeviation="9"/></filter>`,
    `<filter id="${id}-far" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter>`,
    `<radialGradient id="${id}-key" cx=".22" cy=".12" r=".7"><stop stop-color="#fff1cf" stop-opacity=".38"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${id}-vig" cx=".5" cy=".48" r=".78"><stop offset=".5" stop-color="#2a1205" stop-opacity="0"/><stop offset="1" stop-color="#2a1205" stop-opacity=".5"/></radialGradient>`,
    '</defs>',
    // Plastered wall in amber light over a sea-green table (design/victor-cassette/preview/backdrop.py).
    el('image', 'backdrop', dyn, ` href="${options.backdropHref}" width="1280" height="800" preserveAspectRatio="none"`),
  )

  const motes = (near: boolean) => s.motes.filter((m) => m.near === near)
    .map((m) => el('circle', `mote-${m.key}`, dyn, ` fill="url(#${id}-mote)"`)).join('')
  parts.push(`<g>${motes(false)}</g>`)

  for (const side of SIDES) {
    const rings = Array.from({ length: RING_COUNT }, (_, j) =>
      el('circle', `ring-${side}-${j}`, dyn, ` cx="660" cy="410" stroke="${LIGHT}" stroke-width="3"`)).join('')
    parts.push(`<g transform="translate(640 400) rotate(${side === 1 ? 0 : 180})" fill="none" filter="url(#${id}-far)">${rings}</g>`)
  }
  // The ribbons' shadows, drawn from the ribbons themselves so they follow every frame.
  for (const side of SIDES) {
    parts.push(`<g filter="url(#${id}-cast)"><g transform="translate(652 422) rotate(${side === 1 ? 0 : 180})"><use href="#${id}-ribbon-${side === 1 ? 'r' : 'l'}"/></g></g>`)
  }
  for (const side of SIDES) {
    const order = side === 1 ? [...STRIPE_COLORS].reverse() : STRIPE_COLORS
    const stripes = order.map((color, k) =>
      el('path', `stripe-${side}-${k}`, dyn, ` stroke="${color}" stroke-width="44"`)).join('')
    const tape = order.map((_, k) =>
      el('path', `tape-${side}-${k}`, dyn, ` stroke="${LIGHT}" stroke-width="44"`)).join('')
    const staff = [-2, -1, 0, 1, 2].map((j) =>
      el('path', `staff-${side}-${j}`, dyn, ` stroke="${LIGHT}" stroke-opacity=".75" stroke-width="2.5"`)).join('')
    parts.push(
      `<g transform="translate(640 400) rotate(${side === 1 ? 0 : 180})" fill="none">`,
      `<g id="${id}-ribbon-${side === 1 ? 'r' : 'l'}">${stripes}</g>`,
      el('g', `tape-${side}`, dyn, '', tape),
      staff,
      '</g>',
    )
  }

  const glyph = (n: { pair: boolean, color: string }) =>
    `<g fill="${n.color}" filter="url(#${id}-glow)">${n.pair ? PAIR_NOTE : SINGLE_NOTE}</g>`
  for (const r of s.riders) parts.push(el('g', `rider-${r.key}`, dyn, '', glyph(r)))
  for (const n of s.notes) parts.push(el('g', `note-${n.key}`, dyn, '', glyph(n)))

  parts.push(el('ellipse', 'shadow', dyn, ` cx="645" cy="722" rx="365" ry="40" fill="url(#${id}-shade)"`))

  parts.push(el('g', 'product', dyn, '', [
    `<image href="${options.speakerHref}" width="1580" height="995"/>`,
  ].join('')))

  parts.push(`<g>${motes(true)}</g>`)
  parts.push(`<rect width="1280" height="800" fill="url(#${id}-key)" class="vc-screen"/>`, `<rect width="1280" height="800" fill="url(#${id}-vig)"/>`)

  return parts.join('')
}

/**
 * Patch a mounted scene to a new state. `cache` remembers what was last
 * written so unchanged attributes are skipped.
 */
export function applyState(
  root: Element,
  s: SceneState,
  cache: { nodes?: Map<string, Element>, last: Map<string, string> },
) {
  if (!cache.nodes) {
    cache.nodes = new Map()
    root.querySelectorAll('[data-k]').forEach((node) => {
      cache.nodes!.set(node.getAttribute('data-k')!, node)
    })
  }
  const dyn = dynamicAttributes(s)
  for (const key in dyn) {
    const node = cache.nodes.get(key)
    if (!node) continue
    const attrs = dyn[key]
    for (const name in attrs) {
      const id = `${key}|${name}`
      const value = attrs[name]
      if (cache.last.get(id) === value) continue
      cache.last.set(id, value)
      node.setAttribute(name, value)
    }
  }
}
