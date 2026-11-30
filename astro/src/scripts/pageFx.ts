/**
 * Page exit: fades the current page out before following a same-site link,
 * so the next page's staggered load-in (styles/transitions.css) reads as one
 * transition. Works in every browser; nothing here under reduced motion.
 */
const OUT_MS = 280

/** Fade the page out, then go to `href`. Use for navigations started from script. */
export function leaveTo(href: string) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    location.assign(href)
    return
  }
  document.documentElement.classList.add('bx-leave')
  window.setTimeout(() => location.assign(href), OUT_MS)
}

export function initPageFx() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const root = document.documentElement

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return

    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    // Same page (or an in-page #link): let the normal scroll handling run.
    if (url.pathname === location.pathname && url.search === location.search) return
    // Files such as the résumé PDF open as usual.
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return

    e.preventDefault()
    leaveTo(url.href)
  })

  // Coming back through the back/forward cache: show the page again.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) root.classList.remove('bx-leave')
  })
}
