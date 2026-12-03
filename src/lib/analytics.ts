declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

// Injected at build time by vite.config.ts from GA_MEASUREMENT_ID.
const MEASUREMENT_ID = __GA_MEASUREMENT_ID__.trim()
const ID_PATTERN = /^G-[A-Z0-9]+$/
const CONSENT_KEY = 'dineos_analytics_consent'

export type ConsentChoice = 'granted' | 'denied'

let initialized = false

export const analyticsEnabled = Boolean(MEASUREMENT_ID && ID_PATTERN.test(MEASUREMENT_ID))

export const getStoredConsent = (): ConsentChoice | null => {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

const applyConsent = (choice: ConsentChoice) => {
  window.gtag('consent', 'update', { analytics_storage: choice })
}

/** Saves the visitor's choice and tells GA4. */
export const setConsent = (choice: ConsentChoice) => {
  try {
    localStorage.setItem(CONSENT_KEY, choice)
  } catch {
    // Choice just won't persist; the banner will ask again next visit.
  }
  if (initialized) applyConsent(choice)
}

/** Loads GA4 with analytics cookies denied until consent. Does nothing unless GA_MEASUREMENT_ID is valid. */
export const initAnalytics = () => {
  if (initialized || typeof window === 'undefined' || !analyticsEnabled) return
  initialized = true

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js requires the Arguments object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments)
  }

  // Consent defaults must be set before config. Everything stays denied until the visitor accepts.
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  const stored = getStoredConsent()
  if (stored === 'granted') applyConsent('granted')

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.gtag('js', new Date())
  // Page views are sent manually on each route change (single-page app).
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false })
}

export const trackPageView = (path: string) => {
  if (!initialized) return
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}
