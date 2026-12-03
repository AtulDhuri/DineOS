export interface Touch {
  source: string
  medium: string
  campaign: string
  term: string
  content: string
  referrer: string
  landingPage: string
  capturedAt: string
}

export interface Attribution {
  firstTouch: Touch | null
  sessionTouch: Touch | null
}

const FIRST_KEY = 'dineos_first_touch'
const SESSION_KEY = 'dineos_session_touch'

const read = (storage: Storage, key: string): Touch | null => {
  try {
    const raw = storage.getItem(key)
    return raw ? (JSON.parse(raw) as Touch) : null
  } catch {
    return null
  }
}

const write = (storage: Storage, key: string, touch: Touch) => {
  try {
    storage.setItem(key, JSON.stringify(touch))
  } catch {
    // Storage can be unavailable (private mode); attribution is best-effort.
  }
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const buildTouch = (): Touch => {
  const params = new URLSearchParams(window.location.search)
  const referrerHost = hostOf(document.referrer)
  const ownHost = window.location.hostname.replace(/^www\./, '')
  const externalReferrer = referrerHost && referrerHost !== ownHost ? referrerHost : ''

  let source = params.get('utm_source') || ''
  let medium = params.get('utm_medium') || ''

  if (!source) {
    if (params.get('gclid')) { source = 'google'; medium = medium || 'cpc' }
    else if (params.get('fbclid')) { source = 'facebook'; medium = medium || 'paid-social' }
    else if (params.get('msclkid')) { source = 'bing'; medium = medium || 'cpc' }
    else if (params.get('li_fat_id')) { source = 'linkedin'; medium = medium || 'paid-social' }
    else if (params.get('ref')) { source = params.get('ref') as string; medium = medium || 'referral' }
    else if (externalReferrer) { source = externalReferrer; medium = medium || 'referral' }
    else { source = 'direct'; medium = medium || 'none' }
  }

  return {
    source: source.slice(0, 100),
    medium: medium.slice(0, 100),
    campaign: (params.get('utm_campaign') || '').slice(0, 150),
    term: (params.get('utm_term') || '').slice(0, 150),
    content: (params.get('utm_content') || '').slice(0, 150),
    referrer: document.referrer.slice(0, 500),
    landingPage: `${window.location.pathname}${window.location.search}`.slice(0, 500),
    capturedAt: new Date().toISOString(),
  }
}

/** Call once on app start. Stores the first-ever touch and the touch for this browser session. */
export const captureAttribution = () => {
  if (typeof window === 'undefined') return
  if (!read(sessionStorage, SESSION_KEY)) {
    const touch = buildTouch()
    write(sessionStorage, SESSION_KEY, touch)
    if (!read(localStorage, FIRST_KEY)) write(localStorage, FIRST_KEY, touch)
  }
}

export const getAttribution = (): Attribution => ({
  firstTouch: typeof window === 'undefined' ? null : read(localStorage, FIRST_KEY),
  sessionTouch: typeof window === 'undefined' ? null : read(sessionStorage, SESSION_KEY),
})
