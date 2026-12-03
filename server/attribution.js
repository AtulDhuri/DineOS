const str = (value, max = 300) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max)

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]))

const sanitizeTouch = (touch) => {
  if (!touch || typeof touch !== 'object') return null
  return {
    source: str(touch.source, 100),
    medium: str(touch.medium, 100),
    campaign: str(touch.campaign, 150),
    term: str(touch.term, 150),
    content: str(touch.content, 150),
    referrer: str(touch.referrer, 500),
    landingPage: str(touch.landingPage, 500),
    capturedAt: str(touch.capturedAt, 40),
  }
}

const describe = (label, touch) => {
  if (!touch) return null
  return [
    [`${label} source`, `${touch.source || 'unknown'} / ${touch.medium || 'unknown'}`],
    ['Campaign', touch.campaign],
    ['Keyword', touch.term],
    ['Ad content', touch.content],
    ['Referrer', touch.referrer || 'None (direct)'],
    ['Landing page', touch.landingPage],
    ['Captured at', touch.capturedAt],
  ].filter(([, value]) => value)
}

const decode = (value) => {
  try { return decodeURIComponent(String(value)) } catch { return String(value) }
}

/** Reads geo headers set by the hosting platform (Vercel, Cloudflare). No lookup, nothing stored. */
const describeLocation = (headers = {}) => {
  const pick = (...names) => {
    for (const name of names) {
      const value = headers[name]
      if (value) return str(decode(Array.isArray(value) ? value[0] : value), 100)
    }
    return ''
  }
  const country = pick('x-vercel-ip-country', 'cf-ipcountry')
  const region = pick('x-vercel-ip-country-region')
  const city = pick('x-vercel-ip-city', 'cf-ipcity')
  const timezone = pick('x-vercel-ip-timezone', 'cf-timezone')
  const place = [city, region, country].filter(Boolean).join(', ')
  if (!place) return null
  return [['Location', place], ['Visitor timezone', timezone]].filter(([, value]) => value)
}

/** Builds plain-text and HTML blocks describing where a lead came from. Input is untrusted. */
export const formatAttribution = (raw, headers) => {
  const sections = [
    describeLocation(headers),
    describe('First visit', sanitizeTouch(raw?.firstTouch)),
    describe('This session', sanitizeTouch(raw?.sessionTouch)),
  ].filter(Boolean)

  if (!sections.length) return { text: '\n\nTraffic source: Not available', html: '<hr /><p><strong>Traffic source:</strong> Not available</p>' }

  const text = '\n\n--- Traffic source ---\n' + sections.map((rows, i) => (i ? '\n' : '') + rows.map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n')
  const html = '<hr /><h3>Traffic source</h3>' + sections.map((rows) => `<p>${rows.map(([k, v]) => `<strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}`).join('<br />')}</p>`).join('')
  return { text, html }
}
