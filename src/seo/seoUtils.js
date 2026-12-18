export const SITE_NAME = 'Гільдія Декора'
export const DEFAULT_DESCRIPTION =
  'Гільдія Декора у Києві: декоративні фарби OIKOS, ліпнина ORAC DECOR, консультація, підбір матеріалів та замовлення для інтерʼєру.'
export const DEFAULT_IMAGE = '/logo-transparent.png'

export function getSiteUrl() {
  const envUrl = import.meta.env.VITE_SITE_URL
  if (envUrl) return envUrl.replace(/\/+$/, '')
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

export function absoluteUrl(value) {
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  const siteUrl = getSiteUrl()
  const path = value.startsWith('/') ? value : `/${value}`
  return `${siteUrl}${path}`
}

const MAX_TITLE_LENGTH = 65
const SITE_NAME_SUFFIX_RE = new RegExp(`\\s*\\|\\s*${SITE_NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i')

// Builds the final <title> tag: appends the site name once (callers should
// not include it themselves) and keeps the total within 65 chars.
//
// When too long, it drops the least important parts first — the site name,
// then any trailing " — …" / " | …" phrase — and only cuts words as a last
// resort. Cutting the end blindly used to remove product model codes (e.g.
// three different "LED Карниз … Orac Decor C3…" pages got identical titles).
export function buildPageTitle(title) {
  if (!title) return SITE_NAME
  const base = title.replace(SITE_NAME_SUFFIX_RE, '').trim()
  const suffix = ` | ${SITE_NAME}`
  if (base.length + suffix.length <= MAX_TITLE_LENGTH) return `${base}${suffix}`
  if (base.length <= MAX_TITLE_LENGTH) return base

  const head = base.split(/\s+[—|]\s+/)[0].trim()
  if (head.length + suffix.length <= MAX_TITLE_LENGTH) return `${head}${suffix}`
  if (head.length <= MAX_TITLE_LENGTH) return head

  const cut = head.slice(0, MAX_TITLE_LENGTH - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 30 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}
