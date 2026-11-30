/*
 * Shared-element page transition: a project's thumbnail grows into its case
 * study hero, and shrinks back when you return. Runs in <head> so the names are
 * in place before the new page's first frame. Browsers without cross-document
 * view transitions ignore all of it.
 */
;(function () {
  function slugOf(url) {
    try {
      var m = new URL(url, location.href).pathname.match(/^\/projects\/([^/]+)\/?$/)
      return m ? decodeURIComponent(m[1]) : null
    } catch (e) {
      return null
    }
  }
  function tileFor(slug) {
    var els = document.querySelectorAll('[data-vt-slug]')
    for (var i = 0; i < els.length; i++) if (els[i].getAttribute('data-vt-slug') === slug) return els[i]
    return null
  }
  function name(el) {
    if (!el) return
    el.style.viewTransitionName = 'bx-proj'
    el.style.viewTransitionClass = 'bx-proj'
  }
  function clear(el) {
    if (el) el.style.viewTransitionName = ''
  }

  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation) return
    var to = slugOf(e.activation.entry.url)
    var here = slugOf(location.href)
    var el = to ? tileFor(to) : here ? document.querySelector('[data-vt-hero]') : null
    if (!el) return
    var r = el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return
    name(el)
    e.viewTransition.finished.finally(function () { clear(el) })
  })

  /*
   * Page wipe (styles/transitions.css): show the Redline on the incoming page
   * only, and run the wipe upward when going back in history.
   */
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return
    var root = document.documentElement
    root.classList.add('bx-vt')
    var act = window.navigation && navigation.activation
    if (act && act.navigationType === 'traverse' && act.from && act.entry && act.entry.index < act.from.index) {
      try { e.viewTransition.types.add('back') } catch (err) {}
    }
    e.viewTransition.finished.finally(function () { root.classList.remove('bx-vt') })
  })

  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition || !window.navigation || !navigation.activation || !navigation.activation.from) return
    var from = slugOf(navigation.activation.from.url)
    var here = slugOf(location.href)
    var el = here ? document.querySelector('[data-vt-hero]') : from ? tileFor(from) : null
    if (!el) return
    var r = el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return
    name(el)
    e.viewTransition.finished.finally(function () { clear(el) })
  })
})()
