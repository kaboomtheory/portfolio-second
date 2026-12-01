/**
 * Index concept motion: elements marked .ax-in rise in as they enter the
 * viewport, and same-site links fade the page out before they navigate.
 * Plain CSS + IntersectionObserver, so it runs the same in Firefox.
 */
export function initAxFx() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.ax-in'))
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'))
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
    )
    els.forEach((el) => io.observe(el))
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('click', (ev) => {
    if (reduce || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
    const a = (ev.target as Element | null)?.closest?.('a')
    if (!a || a.target || a.hasAttribute('download')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || /\.(pdf|xml)$/i.test(url.pathname)) return
    if (url.pathname === location.pathname && url.hash) return
    ev.preventDefault()
    document.documentElement.classList.add('ax-leave')
    window.setTimeout(() => location.assign(url.href), 260)
  })
  window.addEventListener('pageshow', (e) => {
    if ((e as PageTransitionEvent).persisted) document.documentElement.classList.remove('ax-leave')
  })
}
