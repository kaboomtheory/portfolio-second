/** Small helpers for the redesigned pages. */

/** Same Sanity CDN image at another width. Leaves non-Sanity URLs alone. */
export function sized(url: string | undefined | null, width: number): string {
  if (!url) return ''
  try {
    const u = new URL(url)
    if (!u.hostname.endsWith('sanity.io')) return url
    u.searchParams.set('w', String(width))
    return u.toString()
  } catch {
    return url
  }
}

/** srcset across a few widths, capped at what the layout can use. */
export function srcset(url: string | undefined | null, max = 2200): string {
  if (!url || !/sanity\.io/.test(url)) return ''
  return [480, 720, 960, 1280, 1600, 2200]
    .filter((w) => w <= max)
    .map((w) => `${sized(url, w)} ${w}w`)
    .join(', ')
}

/**
 * Sanity asset URLs end in `<hash>-<width>x<height>.<ext>`, so the original
 * pixel size is known without fetching. Used by the dimension marks.
 */
export function sanityDims(url: string | undefined | null): { w: number; h: number } | null {
  const m = url?.match(/-(\d+)x(\d+)\.[a-z]+(?:\?|$)/i)
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null
}

/** Two digits: 1 -> "01". */
export function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** Keep a quoted label to one or two words. */
export function shortLabel(text: string | undefined | null): string {
  return (text ?? '').trim().split(/\s+/).slice(0, 2).join(' ')
}

/**
 * Display-size pair kerning: wraps the r in r+y / r+v / r+w so it keeps some
 * air (see .bx-kern--wide in brand.css). Returns escaped HTML for set:html.
 */
export function kernDisplay(text: string | undefined | null): string {
  const esc = (text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
  return esc.replace(/r(?=[yvw])/g, '<span class="bx-kern bx-kern--wide">r</span>')
}

/** One image for the home hero's isometric wall: CDN base URL, height / width, and its project. */
export interface WallImage {
  src: string
  r: number
  slug: string
}

/**
 * Every case study image for the hero wall, interleaved so neighbours come from
 * different projects. Wide side-by-side banner strips and very tall infographics
 * are left out: at card size they read as cut-off fragments.
 */
export function wallImages(
  projects: { slug: string; sections?: { image?: string; images?: { image: string }[] }[] }[],
  max = 60,
): WallImage[] {
  const seen = new Set<string>()
  const perProject = projects.map((p) => {
    const urls = (p.sections ?? []).flatMap((s) => [s.image, ...(s.images ?? []).map((i) => i.image)])
    const out: WallImage[] = []
    for (const url of urls) {
      const d = sanityDims(url)
      if (!url || !d) continue
      const src = url.split('?')[0]
      const r = d.h / d.w
      if (seen.has(src) || r < 0.3 || r > 2) continue
      seen.add(src)
      out.push({ src, r: Math.round(r * 1000) / 1000, slug: p.slug })
    }
    return out
  })
  const mixed: WallImage[] = []
  for (let i = 0; mixed.length < max && perProject.some((l) => l.length > i); i++) {
    for (const list of perProject) if (list[i] && mixed.length < max) mixed.push(list[i])
  }
  return mixed
}
