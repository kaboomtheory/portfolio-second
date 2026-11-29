/**
 * Typesets prose that comes from Sanity: straight quotes become curly quotes,
 * spaced hyphens become en dashes and three dots become an ellipsis. Only
 * strings with a space are touched, so slugs, ids, hashes and URLs pass through
 * unchanged.
 */
const SKIP_KEYS = new Set(['_id', '_type', '_key', '_ref', 'slug', 'current', 'url', 'href', 'src', 'link', 'email', 'passwordHash', 'style', 'listItem', 'mimeType', 'extension'])

export function typeset(text: string): string {
  if (!text.includes(' ') || /^(https?:|mailto:|tel:|\/)/.test(text)) return text
  return text
    .replace(/(\w)'(\w)/g, '$1’$2') // don't, Victor's
    .replace(/'(\d\d)s\b/g, '’$1s') // '90s
    .replace(/(^|[\s([{—–-])'/g, '$1‘') // opening single
    .replace(/'/g, '’') // closing single
    .replace(/(^|[\s([{—–-])"/g, '$1“') // opening double
    .replace(/"/g, '”') // closing double
    .replace(/ -{1,2} /g, ' – ') // "Grace - Jeff Buckley", "2018 - 2024"
    .replace(/\.\.\./g, '…')
}

/** Walks a Sanity result and typesets every prose string in it. */
export function typesetDeep<T>(value: T, key = ''): T {
  if (typeof value === 'string') return (SKIP_KEYS.has(key) ? value : typeset(value)) as T
  if (Array.isArray(value)) return value.map((v) => typesetDeep(v, key)) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = typesetDeep(v, k)
    return out as T
  }
  return value
}
