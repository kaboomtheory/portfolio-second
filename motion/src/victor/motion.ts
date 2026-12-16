/**
 * Timing for the Victor cassette loop. Every value is a pure function of the
 * frame, and every periodic term repeats a whole number of times per loop, so
 * frame 0 and frame 180 are the same picture: the resting poster.
 *
 * Story, 6 s at 30 fps, 120 bpm (one beat every 15 frames):
 *   0-6     rest, the poster frame
 *   6-14    the play key goes down; the cassette dips and springs back
 *   12-40   the reels spin up, the meter wakes, the tape starts to flow
 *   40-148  play: notes hop on the beat, sound rings pulse out once a second
 *   148-178 wind down: everything eases back to the resting frame
 */
import { Easing, interpolate, spring } from 'remotion'

export const FPS = 30
export const LOOP = 180
export const BEAT = 15
const TAU = Math.PI * 2

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/** Play envelope: 0 at rest, 1 while the tape runs. */
export const power = (f: number) => {
  const up = spring({ frame: f - 12, fps: FPS, config: { damping: 200, stiffness: 90 } })
  const down = interpolate(f, [148, 178], [1, 0], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) })
  return up * down
}

/** The play key: a quick dip, then a slight rebound past rest. */
export const press = (f: number) => {
  const cfg = { damping: 13, stiffness: 320, mass: 0.6 }
  const down = spring({ frame: f - 6, fps: FPS, config: cfg })
  const up = spring({ frame: f - 10, fps: FPS, config: cfg })
  return down - up
}

/** A short decaying hit on every beat, scaled by the envelope. */
export const beat = (f: number) => {
  const x = (f % BEAT) / BEAT
  return Math.exp(-6 * x) * Math.sin(Math.PI * Math.min(x * 3, 1)) * power(f)
}

/** A sine that repeats `cycles` times per loop. */
export const wave = (f: number, cycles: number, phase = 0) => Math.sin((TAU * cycles * f) / LOOP + phase)

/** How far the tape has run, 0 to 1 across the loop; it speeds up and slows down with the envelope. */
const RUN: number[] = (() => {
  const acc = [0]
  for (let i = 1; i <= LOOP; i++) acc.push(acc[i - 1] + power(i - 0.5))
  return acc.map((v) => v / acc[LOOP])
})()
export const run = (f: number) => {
  const i = Math.max(0, Math.min(LOOP, Math.floor(f)))
  const j = Math.min(LOOP, i + 1)
  return RUN[i] + (RUN[j] - RUN[i]) * (f - i)
}

export const smooth = (x: number) => {
  const v = Math.max(0, Math.min(1, x))
  return v * v * (3 - 2 * v)
}

/**
 * A note's hop: up on its beat, down, and a squash on landing. Returns the
 * lift in px and the squash amount (0 at rest).
 */
export const hop = (f: number, offsetBeats: number) => {
  const period = BEAT * 2
  const local = (((f - offsetBeats * BEAT) % period) + period) % period
  const p = power(f)
  const air = local < 12 ? Math.sin((Math.PI * local) / 12) : 0
  const land = local >= 12 ? Math.exp(-(local - 12) / 3) * Math.sin(((local - 12) / 6) * Math.PI) : 0
  return { lift: air * p, squash: land * p }
}
