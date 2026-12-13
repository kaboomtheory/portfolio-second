/**
 * Cubby: "The hero you deserve."
 *
 * Cubby's two green eyes, drawn from the campaign poster, rest in the dark.
 * They blink, then a searchlight sweeps up and throws the Cubby mark onto the
 * night sky, the way the poster calls its hero. The eyes look up at it, hop
 * with excitement, and settle again as the signal fades.
 */
import { ASSET_ROOT, ease, envelope, lerp, seg, tf } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const SLATE = '#40404f'
const GREEN = '#33d36f'
const LIGHT = '#e9e9f0'

const CYCLE = 8.4
const EYE_Y = 452
const EYE_X = [290, 620]
/** One eye from poster 14, as a crescent 230 wide (the poster's proportions). */
const EYE_W = 115
const EYE_H = 53
const EYE_PATH = `M ${-EYE_W} ${EYE_H * 0.93} C ${-EYE_W * 0.86} ${-EYE_H * 0.3} ${EYE_W * 0.86} ${-EYE_H * 0.3} ${EYE_W} ${EYE_H * 0.93}`
  + ` Q 0 ${EYE_H * 0.67} ${-EYE_W} ${EYE_H * 0.93} Z`

/** Where the signal lands, and where its beam starts. */
const SIGNAL = { x: 1064, y: 196, r: 88 }
const BEAM_FROM = { x: 1250, y: 640 }
/** The arched window from the campaign poster: x, top of the arch, width, sill. */
const WIN = { x: 920, top: 44, w: 290, sill: 520 }
const WIN_R = WIN.w / 2
const WIN_PATH = `M ${WIN.x} ${WIN.sill} V ${WIN.top + WIN_R} A ${WIN_R} ${WIN_R} 0 0 1 ${WIN.x + WIN.w} ${WIN.top + WIN_R} V ${WIN.sill} Z`

function blink(t: number, at: number) {
  // Close in 90 ms, open in 140 ms.
  const close = seg(t, at, at + 0.09)
  const open = seg(t, at + 0.12, at + 0.26)
  return 1 - 0.86 * (ease.inOut(close) - ease.inOut(open))
}

function frame(t: number): Frame {
  const squint = Math.min(blink(t, 1.7), blink(t, 6.9), blink(t, 7.25))
  const signal = envelope(t, 2.5, 3.1, 5.6, 6.2, ease.out)
  const beamSweep = ease.inOut(seg(t, 2.2, 2.9)) * (1 - ease.inOut(seg(t, 5.7, 6.3)))
  const look = envelope(t, 2.9, 3.5, 5.7, 6.4)
  // Two happy hops while the signal is up.
  const hop = Math.max(0, Math.sin(Math.PI * 2 * seg(t, 3.7, 4.7) * 2)) * (seg(t, 3.7, 4.7) < 1 ? 1 : 0)
  const breathe = Math.sin((t / CYCLE) * Math.PI * 4) * 2.5

  const f: Frame = {}
  EYE_X.forEach((x, i) => {
    const dx = look * 52
    const dy = -look * 34 - hop * 14 + breathe
    const sy = squint * (1 + look * 0.08 + hop * 0.12)
    f[`eye${i}`] = { transform: `${tf(x + dx, EYE_Y + dy, 1, look * (i ? 4 : 2))} scale(1 ${Math.round(sy * 1000) / 1000})` }
  })
  f.glow0 = { opacity: 0.3 + look * 0.2 }
  f.glow1 = f.glow0
  f.beam = { transform: tf(BEAM_FROM.x, BEAM_FROM.y, 1, lerp(-28, 0, beamSweep)), opacity: beamSweep * 0.9 }
  f.disc = { transform: tf(SIGNAL.x, SIGNAL.y, lerp(0.7, 1, ease.outBack(signal, 1.2)), lerp(-14, 0, signal)), opacity: signal }
  f.halo = { opacity: signal * 0.55 }
  f.spill = { opacity: signal * 0.07 }
  return f
}

function markup(k: Parameters<MotionScene['markup']>[0]) {
  const beamDx = SIGNAL.x - BEAM_FROM.x
  const beamDy = SIGNAL.y - BEAM_FROM.y
  const len = Math.hypot(beamDx, beamDy)
  const angle = (Math.atan2(beamDy, beamDx) * 180) / Math.PI
  return `
<defs>
  <radialGradient id="${k.ref('sky')}" cx="0.5" cy="0.42" r="0.75">
    <stop offset="0" stop-color="#4d4d60"/>
    <stop offset="0.6" stop-color="${SLATE}"/>
    <stop offset="1" stop-color="#2e2e3a"/>
  </radialGradient>
  <linearGradient id="${k.ref('beam')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${LIGHT}" stop-opacity="0.02"/>
    <stop offset="0.75" stop-color="${LIGHT}" stop-opacity="0.16"/>
    <stop offset="1" stop-color="${LIGHT}" stop-opacity="0.24"/>
  </linearGradient>
  <radialGradient id="${k.ref('disc')}" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#f4f4f8"/>
    <stop offset="0.82" stop-color="#d9d9e2"/>
    <stop offset="1" stop-color="#c9c9d4"/>
  </radialGradient>
  <radialGradient id="${k.ref('halo')}" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0.35" stop-color="${LIGHT}" stop-opacity="0.35"/>
    <stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="${k.ref('night')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#22222c"/>
    <stop offset="1" stop-color="#383846"/>
  </linearGradient>
  <linearGradient id="${k.ref('floor')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.28"/>
  </linearGradient>
  <filter id="${k.ref('blur')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="${k.ref('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<rect width="1280" height="800" fill="url(#${k.ref('sky')})"/>
<clipPath id="${k.ref('glass')}"><path d="${WIN_PATH}"/></clipPath>
<path d="${WIN_PATH}" fill="#2f2f3b" stroke="#5a5a72" stroke-width="16"/>
<g clip-path="url(#${k.ref('glass')})">
  <rect x="${WIN.x}" y="${WIN.top}" width="${WIN.w}" height="${WIN.sill - WIN.top}" fill="url(#${k.ref('night')})"/>
  <g ${k.n('beam')}>
    <polygon points="0,0 ${len},-${SIGNAL.r * 1.05} ${len},${SIGNAL.r * 1.05}" fill="url(#${k.ref('beam')})" transform="rotate(${angle})" filter="url(#${k.ref('soft')})"/>
  </g>
  <circle ${k.n('halo')} cx="${SIGNAL.x}" cy="${SIGNAL.y}" r="${SIGNAL.r * 2}" fill="url(#${k.ref('halo')})"/>
  <g ${k.n('disc')}>
    <circle r="${SIGNAL.r}" fill="url(#${k.ref('disc')})"/>
    <g transform="rotate(-9) scale(0.82)" fill="none" stroke="#3a3a48" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
      <rect x="-58" y="-37" width="116" height="74" rx="12"/>
      <path d="M -30 3 Q -19 -15 -8 3"/>
      <path d="M 8 3 Q 19 -15 30 3"/>
    </g>
  </g>
</g>
<g stroke="#5a5a72" stroke-width="7" fill="none">
  <line x1="${WIN.x + WIN.w / 2}" y1="${WIN.top}" x2="${WIN.x + WIN.w / 2}" y2="${WIN.sill}"/>
  <line x1="${WIN.x}" y1="${WIN.top + WIN_R + 6}" x2="${WIN.x + WIN.w}" y2="${WIN.top + WIN_R + 6}"/>
  <line x1="${WIN.x}" y1="${WIN.sill - 150}" x2="${WIN.x + WIN.w}" y2="${WIN.sill - 150}"/>
</g>
<rect x="${WIN.x - 36}" y="${WIN.sill + 2}" width="${WIN.w + 72}" height="26" rx="13" fill="#56566c"/>
<polygon ${k.n('spill')} points="${WIN.x},${WIN.sill + 30} ${WIN.x + WIN.w},${WIN.sill + 30} ${WIN.x + WIN.w - 260},800 ${WIN.x - 420},800" fill="${LIGHT}"/>
<rect x="0" y="640" width="1280" height="160" fill="url(#${k.ref('floor')})"/>
${EYE_X.map((_, i) => `<g ${k.n(`eye${i}`)} fill="${GREEN}">
  <ellipse data-n="glow${i}" cx="0" cy="${EYE_H * 0.45}" rx="${EYE_W * 0.95}" ry="${EYE_H * 0.7}" filter="url(#${k.ref('blur')})" opacity="0.32"/>
  <path d="${EYE_PATH}"/>
</g>`).join('\n')}
<image href="${k.src('wordmark')}" x="${(EYE_X[0] + EYE_X[1]) / 2 - 92}" y="672" width="184" height="72" preserveAspectRatio="xMidYMid meet"/>
`
}

export const cubbyScene: MotionScene = {
  cycle: CYCLE,
  rest: 0.6,
  fastForward: 2.2,
  grain: 0.12,
  assets: { wordmark: `${ASSET_ROOT}/cubby/wordmark.webp` },
  frame,
  markup,
}
