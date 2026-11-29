/**
 * Hand-marked proof marks: loose pen circles and curved arrows, drawn in
 * cobalt over the page like corrections on a printer's proof. Paths are
 * generated at build time with a fixed wobble, so every render matches.
 */

const wobble = (seed: number, t: number) => Math.sin(t * 2.1 + seed) * 0.55 + Math.sin(t * 5.3 + seed * 1.7) * 0.25

const f = (n: number) => n.toFixed(1)

/**
 * A loose ellipse filling a 100 x 100 box, its stroke running past its start
 * like a pen loop. Draw it in an SVG with viewBox "0 0 100 100" and
 * preserveAspectRatio="none" so it stretches around whatever it circles.
 */
export function penCircle(seed = 1): string {
  const pts: string[] = []
  const start = -150 + seed * 7
  const n = 64
  for (let i = 0; i <= n; i++) {
    const a = ((start + (395 * i) / n) * Math.PI) / 180
    const k = 1 + 0.045 * wobble(seed, a) + 0.03 * (i / n)
    pts.push(`${f(50 + 46 * k * Math.cos(a))} ${f(50 + 44 * k * Math.sin(a))}`)
  }
  return `M ${pts.join(' L ')}`
}

/** A curved pen arrow from (x1, y1) to (x2, y2) with an open head. */
export function penArrow(x1: number, y1: number, x2: number, y2: number, bend = 0.25): string {
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend
  const ang = Math.atan2(y2 - cy, x2 - cx)
  let head = ''
  for (const s of [-1, 1]) {
    const a = ang + Math.PI + s * 0.45
    head += ` M ${x2} ${y2} L ${f(x2 + 14 * Math.cos(a))} ${f(y2 + 14 * Math.sin(a))}`
  }
  return `M ${x1} ${y1} Q ${f(cx)} ${f(cy)} ${x2} ${y2}${head}`
}
