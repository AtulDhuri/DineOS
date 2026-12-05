declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

// Injected at build time by vite.config.ts. The Google tag itself is written into index.html there.
// Tag Manager (GTM_ID) wins over a direct Analytics tag (GA_MEASUREMENT_ID); only one is ever active.
const GTM_ID: string = __GTM_ID__
const GA_ID: string = __GA_MEASUREMENT_ID__
const CONSENT_KEY = 'dineos_analytics_consent'

export type ConsentChoice = 'granted' | 'denied'

export const analyticsEnabled = Boolean(GTM_ID || GA_ID)

export const getStoredConsent = (): ConsentChoice | null => {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

/** Saves the visitor's choice and tells Google. */
export const setConsent = (choice: ConsentChoice) => {
  try {
    localStorage.setItem(CONSENT_KEY, choice)
  } catch {
    // Choice just won't persist; the banner will ask again next visit.
  }
  if (!analyticsEnabled || typeof window.gtag !== 'function') return
  window.gtag('consent', 'update', { analytics_storage: choice })
  // The page view sent on load happened before consent, so it was cookieless and can't be
  // attributed to a source. Re-send it now that cookies are allowed.
  if (choice === 'granted') trackPageView(`${window.location.pathname}${window.location.search}`)
}

/** Kept for the existing call in main.tsx. The tag is already in index.html, so nothing to load here. */
export const initAnalytics = () => undefined

/**
 * Records a conversion or other action. With Tag Manager it becomes a dataLayer event that a
 * Custom Event trigger can listen for. Never pass personal data (names, emails, phone numbers).
 */
export const trackEvent = (name: string, params: Record<string, string | number> = {}) => {
  if (!analyticsEnabled || typeof window.gtag !== 'function') return
  if (GTM_ID) window.dataLayer.push({ event: name, ...params })
  else window.gtag('event', name, params)
}

export const trackPageView = (path: string) => {
  if (!analyticsEnabled || typeof window.gtag !== 'function') return
  const details = { page_path: path, page_location: window.location.href, page_title: document.title }
  if (GTM_ID) {
    // Tag Manager listens for this custom event (see the GTM setup steps).
    window.dataLayer.push({ event: 'spa_page_view', ...details })
  } else {
    window.gtag('event', 'page_view', details)
  }
}
