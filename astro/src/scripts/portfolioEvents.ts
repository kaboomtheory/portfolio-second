// Fixed event names only. Never pass URLs, project slugs or form fields to Clarity.
type Action = 'project_open' | 'resume_open' | 'contact_open' | 'contact_sent'

export function recordAction(action: Action) {
  if (typeof window === 'undefined') return
  try {
    const client = window as Window & { clarity?: (method: 'event', name: Action) => void }
    client.clarity?.('event', action)
  } catch {
    // Analytics must never interrupt navigation or contact form completion.
  }
}

export function initPortfolioEvents() {
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!(link instanceof HTMLAnchorElement)) return
    if (link.pathname.startsWith('/projects/') && link.origin === location.origin) {
      recordAction('project_open')
    } else if (link.hasAttribute('data-resume')) {
      recordAction('resume_open')
    }
  }, { capture: true })
}
