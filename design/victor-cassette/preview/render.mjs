// Renders the Victor cassette thumbnail motion to an MP4, from the same scene
// module the site uses (astro/src/components/thumbnails/victorCassetteScene.ts).
//
// Needs Node 22.6+ and an FFmpeg built with librsvg. From the repo root:
//
//   node --experimental-strip-types design/victor-cassette/preview/render.mjs out-dir
//
// Writes out-dir/victor-cassette-preview.mp4 (intro, then two play cycles,
// the second with a hover that fast-forwards) and out-dir/rest.png (the
// resting frame the grid shows before anything moves).

import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const scene = await import(resolve('astro/src/components/thumbnails/victorCassetteScene.ts'))

const out = resolve(process.argv[2] ?? 'victor-preview')
mkdirSync(out, { recursive: true })
// The speaker goes in as a data URI so each frame file stands alone.
const speakerPath = process.env.SPEAKER_PNG ?? resolve('design/victor-cassette/speaker-victor-logo.png')
const speaker = `data:image/png;base64,${readFileSync(speakerPath).toString('base64')}`
// librsvg reads PNG, so the WebP backdrop is converted once.
const backdropPng = join(out, 'backdrop.png')
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', resolve('astro/public/projects/victor-cassette/backdrop.webp'), backdropPng])
const backdrop = `data:image/png;base64,${readFileSync(backdropPng).toString('base64')}`

const STYLE = '<style>.vc-screen{mix-blend-mode:screen}</style>'
const svg = (clock) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">'
  + STYLE + scene.buildMarkup(scene.sceneAt(clock), { speakerHref: speaker, backdropHref: backdrop, id: 'vc' })
  + '</svg>'

// Same clock rules as the card: the second play runs at fast-forward speed
// between 2 s and 4 s, as if the card were hovered.
const fps = 30
const clocks = []
let clock = scene.INTRO_START - 0.2
const end = scene.CYCLE_DURATION * 2 - 0.4
let speed = 1
while (clock < end) {
  clocks.push(clock)
  const hover = clock > scene.CYCLE_DURATION + 2 && clock < scene.CYCLE_DURATION + 4
  speed += ((hover ? scene.FAST_FORWARD : 1) - speed) * 0.12
  clock = scene.advanceClock(clock, 1 / fps, speed, hover)
}

const grain = 'noise=alls=7:allf=u'
const tmp = join(out, 'frame.svg')
// librsvg in FFmpeg reads SVG from a file, so each frame goes through one.
const rasterize = (clock) => {
  writeFileSync(tmp, svg(clock))
  return execFileSync('ffmpeg', ['-loglevel', 'error', '-i', tmp, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {
    maxBuffer: 1280 * 800 * 3 + 1024,
  })
}

execFileSync('ffmpeg', [
  '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1280x800', '-i', '-',
  '-vf', grain, '-frames:v', '1', join(out, 'rest.png'),
], { input: rasterize(-0.3) })

const ffmpeg = spawn('ffmpeg', [
  '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1280x800', '-framerate', String(fps), '-i', '-',
  '-vf', `${grain},format=yuv420p`, '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', '-an',
  join(out, 'victor-cassette-preview.mp4'),
], { stdio: ['pipe', 'inherit', 'inherit'] })
for (const c of clocks) {
  if (!ffmpeg.stdin.write(rasterize(c))) await new Promise((r) => ffmpeg.stdin.once('drain', r))
}
ffmpeg.stdin.end()
await new Promise((r, reject) => ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : r())))
rmSync(tmp)
console.log(`Wrote ${clocks.length} frames to ${join(out, 'victor-cassette-preview.mp4')}`)
