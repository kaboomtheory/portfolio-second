/**
 * Cubby: "The hero you deserve."
 *
 * Cubby's two green eyes, drawn from the campaign poster, rest in the dark.
 * They blink, then a searchlight sweeps up and throws the Cubby mark onto the
 * night sky, the way the poster calls its hero. The eyes look up at it, hop
 * with excitement, and settle again as the signal fades.
 */
import { ASSET_ROOT, TEXTURES, ease, envelope, lerp, seg, texture, tf, vignette } from './kit.ts'
import type { Frame, MotionScene } from './kit.ts'

const SLATE = '#323249'
const GREEN = '#33d36f'
const LIGHT = '#e9e9f0'

const CYCLE = 8.4
const EYE_Y = 322
const EYE_X = [260, 590]
/** One eye from poster 14, as a crescent 230 wide (the poster's proportions). */
const EYE_W = 136
const EYE_H = 68
const EYE_PATH = `M ${-EYE_W} ${EYE_H * 0.93} C ${-EYE_W * 0.86} ${-EYE_H * 0.3} ${EYE_W * 0.86} ${-EYE_H * 0.3} ${EYE_W} ${EYE_H * 0.93}`
  + ` Q 0 ${EYE_H * 0.67} ${-EYE_W} ${EYE_H * 0.93} Z`

/** Where the signal lands, and where its beam starts. */
const SIGNAL = { x: 978, y: 235, r: 106 }
const BEAM_FROM = { x: 1250, y: 640 }
/** The arched window from the campaign poster: x, top of the arch, width, sill. */
const WIN = { x: 798, top: 52, w: 360, sill: 566 }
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
  f.rim = { opacity: signal * 0.35 }
  f.pool = { opacity: 0.05 + look * 0.05 }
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
    <stop offset="0" stop-color="#42425a"/>
    <stop offset="0.6" stop-color="${SLATE}"/>
    <stop offset="1" stop-color="#17182a"/>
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
    <stop offset="0" stop-color="#161b38"/>
    <stop offset="1" stop-color="#79739c"/>
  </linearGradient>
  <linearGradient id="${k.ref('floor')}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.28"/>
  </linearGradient>
  <linearGradient id="${k.ref('inset')}" x1="0" y1="0" x2="0.6" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0.45"/>
    <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
  </linearGradient>
  <filter id="${k.ref('bloom')}" x="-80%" y="-200%" width="260%" height="500%"><feGaussianBlur stdDeviation="40"/></filter>
  <filter id="${k.ref('blur')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="${k.ref('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<rect width="1280" height="800" fill="url(#${k.ref('sky')})"/>
${texture(k, 'tex-plaster', { opacity: 0.3, tile: 300 })}
<path d="${WIN_PATH}" transform="translate(14 22)" fill="#05060d" opacity="0.55" filter="url(#${k.ref('blur')})"/>
<clipPath id="${k.ref('glass')}"><path d="${WIN_PATH}"/></clipPath>
<path d="${WIN_PATH}" fill="#2f2f3b" stroke="#5a5a72" stroke-width="16"/>
<g clip-path="url(#${k.ref('glass')})">
  <rect x="${WIN.x}" y="${WIN.top}" width="${WIN.w}" height="${WIN.sill - WIN.top}" fill="url(#${k.ref('night')})"/>
  <g transform="translate(-42 0)">
  <g fill="#e9e9ff" opacity=".78">
    <circle cx="893" cy="186" r="3"/><circle cx="1152" cy="290" r="4"/>
    <circle cx="1069" cy="99" r="3"/><circle cx="916" cy="314" r="3"/>
    <path d="M946 110l4 14 14 4-14 4-4 14-4-14-14-4 14-4Z"/>
  </g>
  <path fill="#191a2a" d="M840 405h32v-70h60v99h59v-50h66v46h36v-72h54v38h53v170H840Z"/>
  <path stroke="#f8dc9c" opacity=".76" stroke-width="9" stroke-dasharray="12 15" d="M889 355v78 M910 382v34 M1010 402v60 M1130 379v61 M1110 406v36"/>
  </g>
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
  <rect x="${WIN.x}" y="${WIN.top}" width="${WIN.w}" height="${WIN.sill - WIN.top}" fill="url(#${k.ref('inset')})"/>
  <polygon points="${WIN.x + 40},${WIN.sill} ${WIN.x + 130},${WIN.sill} ${WIN.x + WIN.w},${WIN.top + 150} ${WIN.x + WIN.w},${WIN.top + 60}" fill="#fff" opacity="0.06"/>
  <polygon points="${WIN.x + 150},${WIN.sill} ${WIN.x + 175},${WIN.sill} ${WIN.x + WIN.w},${WIN.top + 250} ${WIN.x + WIN.w},${WIN.top + 222}" fill="#fff" opacity="0.05"/>
</g>
<path ${k.n('rim')} d="${WIN_PATH}" fill="none" stroke="${LIGHT}" stroke-width="3"/>
<g stroke="#5a5a72" stroke-width="7" fill="none">
  <line x1="${WIN.x + WIN.w / 2}" y1="${WIN.sill - 106}" x2="${WIN.x + WIN.w / 2}" y2="${WIN.sill}"/>
  <line x1="${WIN.x}" y1="${WIN.sill - 106}" x2="${WIN.x + WIN.w}" y2="${WIN.sill - 106}"/>
</g>
<rect x="${WIN.x - 30}" y="${WIN.sill + 26}" width="${WIN.w + 60}" height="18" rx="9" fill="#05060d" opacity="0.5" filter="url(#${k.ref('soft')})"/>
<rect x="${WIN.x - 36}" y="${WIN.sill + 2}" width="${WIN.w + 72}" height="26" rx="13" fill="#56566c"/>
<rect x="${WIN.x - 30}" y="${WIN.sill + 3}" width="${WIN.w + 60}" height="5" rx="2.5" fill="#8a8aa6" opacity="0.6"/>
<polygon ${k.n('spill')} points="${WIN.x},${WIN.sill + 30} ${WIN.x + WIN.w},${WIN.sill + 30} ${WIN.x + WIN.w - 260},800 ${WIN.x - 420},800" fill="${LIGHT}"/>
<rect x="0" y="640" width="1280" height="160" fill="url(#${k.ref('floor')})"/>
${vignette(k, 0.55, '#06070f', 0.4, 0.45)}
<ellipse ${k.n('pool')} cx="${(EYE_X[0] + EYE_X[1]) / 2}" cy="${EYE_Y + 40}" rx="420" ry="150" fill="${GREEN}" filter="url(#${k.ref('blur')})"/>
${EYE_X.map((_, i) => `<g ${k.n(`eye${i}`)} fill="${GREEN}">
  <ellipse data-n="glow${i}" cx="0" cy="${EYE_H * 0.45}" rx="${EYE_W * 0.95}" ry="${EYE_H * 0.7}" filter="url(#${k.ref('blur')})" opacity="0.32"/>
  <ellipse cx="0" cy="${EYE_H * 0.4}" rx="${EYE_W * 1.6}" ry="${EYE_H * 1.5}" filter="url(#${k.ref('bloom')})" opacity="0.14"/>
  <path d="${EYE_PATH}"/>
</g>`).join('\n')}
<image href="${k.src('wordmark')}" x="${(EYE_X[0] + EYE_X[1]) / 2 - 175}" y="531" width="350" height="137" preserveAspectRatio="xMidYMid meet" opacity="0.35" filter="url(#${k.ref('soft')})"/>
<image href="${k.src('wordmark')}" x="${(EYE_X[0] + EYE_X[1]) / 2 - 175}" y="523" width="350" height="137" preserveAspectRatio="xMidYMid meet"/>
`
}

export const cubbyScene: MotionScene = {
  cycle: CYCLE,
  rest: 3.68,
  fastForward: 1.22,
  grain: 0.12,
  assets: { wordmark: `${ASSET_ROOT}/cubby/wordmark.webp`, ...TEXTURES },
  frame,
  markup,
}
