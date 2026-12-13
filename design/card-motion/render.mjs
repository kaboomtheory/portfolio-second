// Renders the project card motion studies to stills and MP4s, from the same
// scene modules the site uses (astro/src/components/thumbnails/motion).
//
// Needs Node 22.6+ and an FFmpeg built with librsvg. From the repo root:
//
//   node --experimental-strip-types design/card-motion/render.mjs out-dir [scene ...] [--sheet] [--mp4]
//
// --sheet writes out-dir/<scene>-sheet.jpg (12 frames across one loop),
// --mp4 writes out-dir/<scene>.mp4 (one loop at 30 fps, 640 x 400), and
// every run writes out-dir/<scene>-rest.png (the resting frame).
// Images that live in Sanity (not in the repo) come from LOCAL_ASSETS, a
// folder that mirrors their keys, e.g. LOCAL_ASSETS/retro/lunchbox.webp.

import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

const root = resolve('astro/src/components/thumbnails/motion')
const kit = await import(join(root, 'kit.ts'))
const { scenes } = await import(join(root, 'scenes.ts'))

const args = process.argv.slice(2)
const out = resolve(args.find((a) => !a.startsWith('--')) ?? 'card-motion-preview')
const names = args.filter((a) => !a.startsWith('--')).slice(1)
const wantSheet = args.includes('--sheet')
const wantMp4 = args.includes('--mp4')
mkdirSync(out, { recursive: true })

const mime = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' }
const dataUri = (file) => `data:${mime[extname(file)]};base64,${readFileSync(file).toString('base64')}`

function assetsFor(name, scene) {
  const local = process.env.LOCAL_ASSETS
  const map = {}
  for (const [key, value] of Object.entries(scene.assets)) {
    if (value.startsWith('/')) {
      map[key] = dataUri(join('astro/public', value))
    } else if (local) {
      const file = join(local, name, `${key}.webp`)
      if (existsSync(file)) map[key] = dataUri(file)
    }
  }
  return map
}

const STYLE = '<style>.mt-multiply{mix-blend-mode:multiply}.mt-screen{mix-blend-mode:screen}.mt-overlay{mix-blend-mode:overlay}.mt-soft-light{mix-blend-mode:soft-light}.mt-isolate{isolation:isolate}</style>'

function svgAt(scene, assets, clock, w, h) {
  const body = kit.buildMarkup({ ...scene, rest: clock }, { id: 'p', assets })
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 1280 800">${STYLE}${body}</svg>`
}

function rasterize(svg, w, h, tmp) {
  writeFileSync(tmp, svg)
  return execFileSync('ffmpeg', ['-loglevel', 'error', '-i', tmp, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {
    maxBuffer: w * h * 3 + 1024,
  })
}

function still(buf, w, h, file, vf = 'noise=alls=6:allf=u') {
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', '-', '-vf', vf, '-frames:v', '1', file], { input: buf })
}

for (const [name, scene] of Object.entries(scenes)) {
  if (names.length && !names.includes(name)) continue
  const assets = assetsFor(name, scene)
  const tmp = join(out, `${name}.svg`)
  still(rasterize(svgAt(scene, assets, scene.rest, 1280, 800), 1280, 800, tmp), 1280, 800, join(out, `${name}-rest.png`))

  if (wantSheet) {
    const n = 12
    const w = 480
    const h = 300
    const frames = Array.from({ length: n }, (_, i) => rasterize(svgAt(scene, assets, (scene.cycle * i) / n, w, h), w, h, tmp))
    execFileSync('ffmpeg', [
      '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-framerate', '1', '-i', '-',
      '-vf', 'tile=4x3:padding=6:color=0x222222', '-frames:v', '1', join(out, `${name}-sheet.jpg`),
    ], { input: Buffer.concat(frames) })
  }

  if (wantMp4) {
    const w = 640
    const h = 400
    const fps = 30
    const ff = spawn('ffmpeg', [
      '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-framerate', String(fps), '-i', '-',
      '-vf', 'noise=alls=5:allf=u,format=yuv420p', '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', '-an', join(out, `${name}.mp4`),
    ], { stdio: ['pipe', 'inherit', 'inherit'] })
    const count = Math.round(scene.cycle * fps)
    for (let i = 0; i < count; i++) {
      const clock = kit.wrap(scene.rest + i / fps, scene.cycle)
      if (!ff.stdin.write(rasterize(svgAt(scene, assets, clock, w, h), w, h, tmp))) {
        await new Promise((r) => ff.stdin.once('drain', r))
      }
    }
    ff.stdin.end()
    await new Promise((r, reject) => ff.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : r())))
  }
  rmSync(tmp, { force: true })
  console.log(`rendered ${name}`)
}
