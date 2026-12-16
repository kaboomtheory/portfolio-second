import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion'
import { beat, hop, LOOP, power, press, run, smooth, wave } from './motion'

/*
 * Victor cassette speaker, portfolio card loop (1280 x 800, 6 s, muted).
 * Layer plan and coordinates follow design/victor-cassette/README.md.
 * Flat amber field, ink notes and cream sparkles, as in the original key art.
 */

const INK = '#241e23'
const CREAM = '#ffefcf'
const STRIPES = ['#ffc54d', '#f44932', '#2a242a', '#53c1c5', '#9e422e']
const SIDES = [1, -1] as const
const fmt = (n: number) => String(Math.round(n * 100) / 100)

// ------------------------------------------------------------ geometry

const stripePath = (k: number, x: number, y: number) => {
  const d = k * 43 - 86
  const y0 = 55 + d
  return `M-100 ${y0}H214C${fmt(x - 5 + d * 0.55)} ${y0} ${fmt(x - 6 + d * 0.64)} ${fmt(y + d)} ${fmt(x + 166)} ${fmt(y + d)}H760`
}

type Cubic = [number, number, number, number, number, number, number, number]
const staffCubic = (j: number, bend: number): Cubic => {
  const d = j * 12
  return [80, 88 + d, 372, 40 + d, 491, 205 + d + bend, 732, 116 + d]
}
const cubicPath = (c: Cubic) => `M${c.slice(0, 2).map(fmt).join(' ')}C${c.slice(2).map(fmt).join(' ')}`
const cubicAt = (c: Cubic, t: number) => {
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
/** Each side is drawn in local coordinates; the left one is the right turned 180 degrees about the centre. */
const sideTransform = (side: number) => `translate(640 400) rotate(${side === 1 ? 0 : 180})`

/** The tape and the staff move together: one slow swell, two per loop. */
const tapeShape = (f: number, side: number) => {
  const p = power(f)
  const b = beat(f)
  return {
    x: 414 + p * 18 * wave(f, 2, side * 1.1 + 0.6),
    y: -205 + p * (30 * wave(f, 2, side * 1.1)) + 7 * b,
    bend: p * 16 * wave(f, 2, side * 1.1 - 0.5) + 6 * b,
  }
}

// ------------------------------------------------------------ glyphs

const SingleNote = ({ fill }: { fill: string }) => (
  <g fill={fill}>
    <ellipse rx="14" ry="10.08" transform="rotate(-18.33)" />
    <rect x="6" y="-49" width="7" height="49" />
    <path d="M12 -49C14 -37 40 -37 23 -15C28 -30 14 -27 12 -31Z" />
  </g>
)
const PairNote = ({ fill }: { fill: string }) => (
  <g fill={fill}>
    <ellipse rx="14" ry="10.08" transform="rotate(-18.33)" />
    <rect x="6" y="-49" width="7" height="49" />
    <g transform="translate(34 -6)">
      <ellipse rx="14" ry="10.08" transform="rotate(-18.33)" />
      <rect x="6" y="-49" width="7" height="49" />
    </g>
    <path d="M6 -49L47 -56V-42L6 -35Z" />
  </g>
)
const SPARK = 'M50 0Q54 46 100 50Q54 54 50 100Q46 54 0 50Q46 46 50 0Z'

// ------------------------------------------------------------ layers

const Backdrop = () => (
  <svg width="1280" height="800" viewBox="0 0 1280 800" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <radialGradient id="amber" gradientUnits="userSpaceOnUse" cx="580" cy="358" r="833">
        <stop offset=".114" stopColor="#ffde87" />
        <stop offset="1" stopColor="#ff8a24" />
      </radialGradient>
    </defs>
    <rect x="-80" y="-80" width="1440" height="960" fill="url(#amber)" />
  </svg>
)

/** Sound rings: they drift outward one step a second, and a brighter wave rolls out on every other beat. */
const Rings = ({ f }: { f: number }) => {
  const p = power(f)
  const drift = (f / LOOP) * 60
  const pulseAge = (f % 30) / 30
  const pulseR = 129 + pulseAge * 130
  return (
    <>
      {SIDES.map((side) => (
        <g key={side} transform={sideTransform(side)} fill="none" stroke={CREAM} strokeWidth="3">
          {Array.from({ length: 13 }, (_, j) => {
            const base = (j * 10 + drift) % 130
            const r = 129 + base
            const edge = Math.min(1, base / 16, (130 - base) / 16)
            const glow = Math.exp(-(((r - pulseR) / 16) ** 2)) * p * (1 - pulseAge)
            return <circle key={j} cx="660" cy="410" r={fmt(r)} strokeOpacity={fmt(edge * (0.3 + 0.45 * glow))} />
          })}
        </g>
      ))}
    </>
  )
}

/** The tape ribbons, their soft shadow on the wall, and a sheen that runs out along them while playing. */
const Tape = ({ f }: { f: number }) => {
  const p = power(f)
  const u = run(f)
  return (
    <>
      <defs>
        <filter id="cast" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1480" height="1000">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {SIDES.map((side) => {
        const s = tapeShape(f, side)
        const order = side === 1 ? [...STRIPES].reverse() : STRIPES
        return (
          <g key={side} transform={sideTransform(side)} fill="none" strokeWidth="44">
            <g transform="translate(10 14)" filter="url(#cast)" opacity=".2">
              {order.map((_, k) => <path key={k} d={stripePath(k, s.x, s.y)} stroke="#3a1505" />)}
            </g>
            {order.map((color, k) => <path key={k} d={stripePath(k, s.x, s.y)} stroke={color} />)}
            <g opacity={fmt(0.22 * smooth(p * 1.5))} stroke={CREAM}>
              {order.map((_, k) => {
                const g = 0.07
                const pos = (u * 6 + k * 0.03) % 1
                return (
                  <path
                    key={k}
                    d={stripePath(k, s.x, s.y)}
                    pathLength={1}
                    strokeDasharray={`${g} 2`}
                    strokeDashoffset={fmt(g - pos * (1 + g))}
                  />
                )
              })}
            </g>
          </g>
        )
      })}
    </>
  )
}

/** Staff lines that flex with the tape, and small notes that ride them out of the cassette. */
const Staff = ({ f }: { f: number }) => {
  const p = power(f)
  const u = run(f)
  return (
    <>
      {SIDES.map((side) => {
        const { bend } = tapeShape(f, side)
        const centre = staffCubic(0, bend)
        return (
          <g key={side} transform={sideTransform(side)}>
            <g fill="none" stroke={INK} strokeOpacity=".89" strokeWidth="2.5">
              {[-2, -1, 0, 1, 2].map((j) => <path key={j} d={cubicPath(staffCubic(j, bend))} />)}
            </g>
            {[0, 1, 2].map((i) => {
              const q = (u * 3 + i / 3) % 1
              const at = cubicAt(centre, 0.45 + 0.55 * q)
              const pitch = [-1, 1.5, 0][i] * 12
              const fade = Math.min(1, q / 0.1, (1 - q) / 0.15)
              let tilt = (Math.atan2(at.dy, at.dx) * 180) / Math.PI
              if (side === -1) tilt += 180
              const pop = smooth(q / 0.12)
              return (
                <g
                  key={i}
                  opacity={fmt(Math.max(0, fade) * smooth(p * 2))}
                  transform={`translate(${fmt(at.x)} ${fmt(at.y - pitch)}) rotate(${side === 1 ? 0 : 180}) rotate(${fmt(tilt * 0.5)}) scale(${fmt(0.5 * pop)})`}
                >
                  {i === 2 ? <PairNote fill={INK} /> : <SingleNote fill={INK} />}
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

const NOTES = [
  { x: 155, y: 245, angle: -16.6, scale: 1.05, pair: true, offset: 0 },
  { x: 235, y: 154, angle: 12.6, scale: 0.8, pair: false, offset: 1 },
  { x: 1084, y: 560, angle: 16, scale: 1.05, pair: true, offset: 1 },
  { x: 1175, y: 482, angle: 23.5, scale: 0.8, pair: false, offset: 0 },
]

/** The four big notes hop on alternate beats, squashing a little as they land. */
const Notes = ({ f }: { f: number }) => (
  <>
    {NOTES.map((n, i) => {
      const { lift, squash } = hop(f, n.offset)
      const sx = 1 + 0.1 * squash
      const sy = 1 - 0.12 * squash
      return (
        <g
          key={i}
          transform={`translate(${n.x} ${fmt(n.y - 16 * lift)}) rotate(${fmt(n.angle + (i % 2 ? -5 : 5) * lift)}) scale(${fmt(n.scale * sx)} ${fmt(n.scale * sy)})`}
        >
          {n.pair ? <PairNote fill={INK} /> : <SingleNote fill={INK} />}
        </g>
      )
    })}
  </>
)

const SPARKS = [
  { x: 289, y: 90, w: 60, phase: 0 },
  { x: 1025, y: 675, w: 60, phase: 2.1 },
  { x: 73, y: 326, w: 30, phase: 4.2 },
  { x: 1170, y: 650, w: 30, phase: 1.1 },
]

/** Sparkles twinkle on their own slow cycle, four per loop. */
const Sparks = ({ f }: { f: number }) => (
  <>
    {SPARKS.map((s, i) => {
      const tw = wave(f, 4, s.phase)
      const scale = (s.w / 100) * (0.9 + 0.18 * tw)
      return (
        <path
          key={i}
          d={SPARK}
          fill={CREAM}
          transform={`translate(${s.x} ${s.y}) rotate(${fmt(12 * tw)}) scale(${fmt(scale)}) translate(-50 -50)`}
        />
      )
    })}
  </>
)

const FloorShadow = ({ f }: { f: number }) => {
  const p = power(f)
  const k = press(f)
  return (
    <>
      <defs>
        <radialGradient id="shade">
          <stop stopColor="#401206" stopOpacity=".34" />
          <stop offset="1" stopColor="#401206" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="645"
        cy="722"
        rx="365"
        ry="40"
        fill="url(#shade)"
        transform={`translate(645 722) scale(${fmt(1 - 0.08 * p + 0.05 * k)} 1) translate(-645 -722)`}
        opacity={fmt(1 - 0.3 * p + 0.2 * k)}
      />
    </>
  )
}

// ------------------------------------------------------------ product

const EQ_REST = [4, 6, 5, 4, 3, 5, 7, 6, 4, 5, 6, 7, 9, 8, 7, 5, 6, 4, 3]
const eqColor = (seg: number) => (seg < 4 ? '#6bd7d1' : seg < 7 ? '#ffc554' : '#ff5742')

/** The level meter: steps between its resting shape and a live reading, in whole LED segments. */
const Meter = ({ f }: { f: number }) => {
  const p = power(f)
  const b = beat(f)
  const u = f / LOOP
  return (
    <g transform="translate(657 410)">
      <rect width="261" height="91" fill="#0f1010" />
      {EQ_REST.map((rest, j) => {
        const v =
          0.45 +
          0.25 * Math.cos(j * 0.47 + Math.PI * 2 * 6 * u) +
          0.15 * Math.sin(j * 0.75 - Math.PI * 2 * 9 * u) +
          0.13 * Math.sin(j * 1.64 + Math.PI * 2 * 12 * u) +
          0.3 * b
        const live = 1 + 8 * Math.max(0, Math.min(1, v))
        const n = Math.max(1, Math.min(9, Math.round(rest + (live - rest) * p)))
        return (
          <g key={j} transform={`translate(${10 + 13 * j} 77)`}>
            {Array.from({ length: n }, (_, s) => (
              <rect key={s} y={-9 * s} width="9" height="6" fill={eqColor(s)} />
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** The reels spin up with the tape and coast to a stop on a matching spoke, so the loop is seamless. */
const Reel = ({ x, angle }: { x: number, angle: number }) => (
  <g transform={`translate(${x} 452) rotate(${fmt(angle)})`}>
    <circle r="82" fill="#0c0b10" />
    <circle r="80.5" fill="#474143" />
    <circle r="77.5" fill="#0c0b10" />
    <circle r="70" fill="#211f20" />
    <circle r="54" fill="#f2e3c5" />
    <circle r="35" fill="#241e23" />
    <circle r="19" fill="#06070a" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <rect x="-6" y="-39" width="12" height="14" fill={CREAM} />
        <circle cy="-46" r="4" fill="#504444" />
      </g>
    ))}
  </g>
)

const Product = ({ f }: { f: number }) => {
  const p = power(f)
  const b = beat(f)
  const k = press(f)
  const x = 640 + 6 * p * wave(f, 2)
  const y = 408 - 12 * p + 4 * p * wave(f, 2, Math.PI / 2) - 4 * p - 2.5 * b + 8 * k
  const angle = -8.31 + 1.3 * p * wave(f, 2) + 0.5 * b
  const scale = 0.525 * (1 + 0.022 * p + 0.008 * b - 0.014 * k)
  // Six spokes, so any whole multiple of 60 degrees lands on the resting frame.
  const spin = run(f) * 360 * 5
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1580,
        height: 995,
        transformOrigin: '0 0',
        transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale}) translate(-790px, -498px)`,
      }}
    >
      <Img src={staticFile('victor/speaker.png')} style={{ position: 'absolute', inset: 0, width: 1580, height: 995 }} />
      <svg width="1580" height="995" viewBox="0 0 1580 995" style={{ position: 'absolute', inset: 0 }}>
        <Reel x={481} angle={spin} />
        <Reel x={1096} angle={spin + 22} />
        <Meter f={f} />
      </svg>
    </div>
  )
}

// ------------------------------------------------------------ grain

const Grain = () => (
  <svg width="1280" height="800" style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.22 }}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1280" height="800" filter="url(#grain)" />
  </svg>
)

// ------------------------------------------------------------ composition

export const VictorCassette: React.FC = () => {
  const f = useCurrentFrame()
  // A slow breath of a push-in across the loop, back to 1 at the seam.
  const camera = 1 + 0.018 * (1 - Math.cos((Math.PI * 2 * f) / LOOP)) / 2
  return (
    <AbsoluteFill style={{ backgroundColor: '#ffb054', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, transformOrigin: '50% 52%' }}>
        <Backdrop />
        <svg width="1280" height="800" viewBox="0 0 1280 800" style={{ position: 'absolute', inset: 0 }}>
          <Rings f={f} />
          <Tape f={f} />
          <Staff f={f} />
          <Notes f={f} />
          <Sparks f={f} />
          <FloorShadow f={f} />
        </svg>
        <Product f={f} />
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  )
}
