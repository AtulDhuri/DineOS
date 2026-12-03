import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { analyticsEnabled, getStoredConsent, setConsent } from '../../lib/analytics'

export const CookieBanner: React.FC = () => {
  const [visible, setVisible] = useState(() => analyticsEnabled && getStoredConsent() === null)

  if (!visible) return null

  const choose = (choice: 'granted' | 'denied') => {
    setConsent(choice)
    setVisible(false)
  }

  return (
    <div role="dialog" aria-label="Cookie preferences" className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
      <p className="text-sm text-[#0F172A]">
        We use analytics cookies to understand how visitors find and use this site. No ads, nothing sold.{' '}
        <Link to="/contact" className="font-semibold text-brand-600 underline">Questions?</Link>
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => choose('denied')} className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50">Decline</button>
        <button type="button" onClick={() => choose('granted')} className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600">Accept</button>
      </div>
    </div>
  )
}

export default CookieBanner
