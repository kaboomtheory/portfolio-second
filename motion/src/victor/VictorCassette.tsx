import { loadFont } from '@remotion/fonts'
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion'
import { LOOP, progress, wave } from './motion'

/*
 * Victor cassette speaker, portfolio card loop (1280 x 800, 6 s, muted).
 * A quiet product shot on the site's light field, labeled Off-White style
 * with the project's own Sanity fields. The speaker floats, the reels turn,
 * and the leader lines stay pinned to the product as it moves.
 */

// The site's faces (Inter Tight, Geist Mono), bundled as variable WOFF2 files (OFL).
const SANS = 'Inter Tight'
const MONO = 'Geist Mono'
loadFont({ family: SANS, url: staticFile('fonts/InterTight.woff2'), weight: '100 900' })
loadFont({ family: MONO, url: staticFile('fonts/GeistMono.woff2'), weight: '100 900' })

/** Sky palette from astro/src/styles/brand.css. */
const BG = '#f3f7fb'
const INK = '#101a2c'
const RULE = 'rgba(16, 26, 44, 0.45)'

/** From the Sanity project document (slug cassette-bluetooth-speaker). */
export type VictorCassetteProps = {
  readonly name: string
  readonly client: string
  readonly role: string
  readonly tags: string[]
}

const fmt = (n: number) => String(Math.round(n * 100) / 100)

// ------------------------------------------------------------ product pose

/** Speaker image size and its centre, in image pixels. */
const IMG_W = 1580
const IMG_H = 995
const CX = 790
const CY = 498

type Pose = { x: number, y: number, angle: number, scale: number }

/** A slow float: one breath per loop, with a lighter drift across it. */
const poseAt = (f: number): Pose => ({
  x: 640 + 7 * wave(f, 1, Math.PI / 2) - 7,
  y: 404 + 9 * wave(f, 1) + 2.5 * wave(f, 2, 0.8),
  angle: -6 + 0.9 * wave(f, 1, 0.6),
  scale: 0.44,
})

/** An image-pixel point on the speaker, in scene coordinates for a pose. */
const project = (pose: Pose, px: number, py: number) => {
  const a = (pose.angle * Math.PI) / 180
  const dx = (px - CX) * pose.scale
  const dy = (py - CY) * pose.scale
  return { x: pose.x + dx * Math.cos(a) - dy * Math.sin(a), y: pose.y + dx * Math.sin(a) + dy * Math.cos(a) }
}

/** Anchor points on the speaker, in image pixels. */
const ANCHOR = {
  logo: { x: 300, y: 300 },
  reel: { x: 1096, y: 452 },
  grille: { x: 520, y: 840 },
  label: { x: 1290, y: 640 },
}

// ------------------------------------------------------------ pieces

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
        <rect x="-6" y="-39" width="12" height="14" fill="#ffefcf" />
        <circle cy="-46" r="4" fill="#504444" />
      </g>
    ))}
  </g>
)

const EQ_REST = [4, 6, 5, 4, 3, 5, 7, 6, 4, 5, 6, 7, 9, 8, 7, 5, 6, 4, 3]
const eqColor = (seg: number) => (seg < 4 ? '#6bd7d1' : seg < 7 ? '#ffc554' : '#ff5742')

/** The level meter breathes a segment or two around its resting shape. */
const Meter = ({ f }: { f: number }) => {
  const u = progress(f)
  return (
    <g transform="translate(657 410)">
      <rect width="261" height="91" fill="#0f1010" />
      {EQ_REST.map((rest, j) => {
        const v = 1.6 * Math.sin(j * 0.9 + Math.PI * 2 * 4 * u) + 1.1 * Math.sin(j * 1.7 - Math.PI * 2 * 6 * u)
        const n = Math.max(1, Math.min(9, Math.round(rest + v)))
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

const Product = ({ f, pose }: { f: number, pose: Pose }) => {
  // Two turns per loop; six spokes, so the reels land back on frame 0.
  const spin = progress(f) * 720
  // A soft band of light crosses the label once per loop.
  const sweep = -0.3 + 1.6 * progress(f)
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: IMG_W,
        height: IMG_H,
        transformOrigin: '0 0',
        transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.angle}deg) scale(${pose.scale}) translate(${-CX}px, ${-CY}px)`,
      }}
    >
      <Img src={staticFile('victor/speaker.png')} style={{ position: 'absolute', inset: 0, width: IMG_W, height: IMG_H }} />
      <svg width={IMG_W} height={IMG_H} viewBox={`0 0 ${IMG_W} ${IMG_H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.35">
            <stop offset={fmt(sweep - 0.12)} stopColor="#fff" stopOpacity="0" />
            <stop offset={fmt(sweep)} stopColor="#fff" stopOpacity=".16" />
            <stop offset={fmt(sweep + 0.12)} stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="body">
            <image href={staticFile('victor/speaker.png')} width={IMG_W} height={IMG_H} />
          </mask>
        </defs>
        <Reel x={481} angle={spin} />
        <Reel x={1096} angle={spin + 22} />
        <Meter f={f} />
        <rect width={IMG_W} height={IMG_H} fill="url(#sheen)" mask="url(#body)" />
      </svg>
    </div>
  )
}

/** Contact shadow: tighter and darker as the speaker sinks, wider and softer as it lifts. */
const Shadow = ({ pose }: { pose: Pose }) => {
  const lift = (404 - pose.y) / 11
  return (
    <svg width="1280" height="800" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="contact">
          <stop stopColor={INK} stopOpacity=".2" />
          <stop offset=".55" stopColor={INK} stopOpacity=".07" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx={fmt(pose.x + 6)}
        cy="652"
        rx={fmt(330 * (1 + 0.05 * lift))}
        ry={fmt(26 * (1 + 0.05 * lift))}
        fill="url(#contact)"
        opacity={fmt(1 - 0.18 * lift)}
      />
    </svg>
  )
}

/** A leader: a dot on the product, a straight run to an elbow, then flat to the label. */
const Leader = ({ from, elbow, to }: { from: { x: number, y: number }, elbow: { x: number, y: number }, to: { x: number, y: number } }) => (
  <g>
    <path
      d={`M${fmt(from.x)} ${fmt(from.y)}L${fmt(elbow.x)} ${fmt(elbow.y)}L${fmt(to.x)} ${fmt(to.y)}`}
      fill="none"
      stroke={INK}
      strokeWidth="1.5"
    />
    <circle cx={fmt(from.x)} cy={fmt(from.y)} r="5" fill={BG} stroke={INK} strokeWidth="1.5" />
    <circle cx={fmt(from.x)} cy={fmt(from.y)} r="1.8" fill={INK} />
  </g>
)

const caps = (s: string) => s.toUpperCase()

const label = (size: number, weight = 500, mono = false): React.CSSProperties => ({
  position: 'absolute',
  fontFamily: mono ? MONO : SANS,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.15,
  letterSpacing: mono ? '0.04em' : '0.01em',
  color: INK,
  whiteSpace: 'nowrap',
})

// ------------------------------------------------------------ composition

export const VictorCassette: React.FC<VictorCassetteProps> = ({ name, client, role, tags }) => {
  const f = useCurrentFrame() % LOOP
  const pose = poseAt(f)
  const logo = project(pose, ANCHOR.logo.x, ANCHOR.logo.y)
  const reel = project(pose, ANCHOR.reel.x, ANCHOR.reel.y)
  const grille = project(pose, ANCHOR.grille.x, ANCHOR.grille.y)

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: 'hidden' }}>
      {/* Frame: corner ticks and a hairline, as on a spec sheet. */}
      <svg width="1280" height="800" style={{ position: 'absolute', inset: 0 }}>
        <rect x="40" y="40" width="1200" height="720" fill="none" stroke={RULE} strokeOpacity=".35" strokeWidth="1" />
        {[[40, 40, 1, 1], [1240, 40, -1, 1], [40, 760, 1, -1], [1240, 760, -1, -1]].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M${x} ${y + 22 * sy}V${y}H${x + 22 * sx}`} fill="none" stroke={INK} strokeWidth="2" />
        ))}
      </svg>

      <Shadow pose={pose} />
      <Product f={f} pose={pose} />

      <svg width="1280" height="800" style={{ position: 'absolute', inset: 0 }}>
        <Leader from={logo} elbow={{ x: 300, y: 150 }} to={{ x: 72, y: 150 }} />
        <Leader from={reel} elbow={{ x: 1010, y: 150 }} to={{ x: 1208, y: 150 }} />
        <Leader from={grille} elbow={{ x: 470, y: 702 }} to={{ x: 72, y: 702 }} />
      </svg>

      {/* Labels sit on the leaders. Text comes from props, never invented here. */}
      <div style={{ ...label(42, 700), left: 72, top: 92, letterSpacing: '-0.01em' }}>“{caps(name)}”</div>
      <div style={{ ...label(21, 500, true), right: 72, top: 118 }}>{caps(client)}</div>
      <div style={{ ...label(21, 500, true), left: 72, top: 670 }}>{caps(role)}</div>
      <div style={{ ...label(16, 400, true), right: 72, bottom: 72, textAlign: 'right', lineHeight: 1.45 }}>
        {tags.map((t) => (
          <div key={t}>{caps(t)}</div>
        ))}
      </div>
    </AbsoluteFill>
  )
}
