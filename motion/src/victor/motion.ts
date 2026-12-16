/**
 * Timing helpers for the card loops. Every periodic term repeats a whole
 * number of times per loop, so the last frame flows back into frame 0.
 */
export const FPS = 30
export const LOOP = 180
const TAU = Math.PI * 2

/** A sine that repeats `cycles` times per loop. */
export const wave = (f: number, cycles: number, phase = 0) => Math.sin((TAU * cycles * f) / LOOP + phase)

/** 0 to 1 across the loop. */
export const progress = (f: number) => (((f % LOOP) + LOOP) % LOOP) / LOOP
