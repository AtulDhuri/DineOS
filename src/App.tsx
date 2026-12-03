import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Home } from './pages/Home'
import { Product } from './pages/Product'
import { Features } from './pages/Features'
import { Solutions } from './pages/Solutions'
import { Pricing } from './pages/Pricing'
import { Demo } from './pages/Demo'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Blog } from './pages/Blog'
import { NotFound } from './pages/NotFound'
import { trackPageView } from './lib/analytics'
import { CookieBanner } from './components/ui/CookieBanner'

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation()

  React.useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return null
}

const PageViewTracker: React.FC = () => {
  const { pathname, search } = useLocation()

  React.useEffect(() => {
    // Wait a tick so react-helmet has updated document.title.
    const id = window.setTimeout(() => trackPageView(`${pathname}${search}`), 100)
    return () => window.clearTimeout(id)
  }, [pathname, search])

  return null
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pt-16">
      <Navbar />
      <ScrollToTop />
      <main className="[&>*>section:first-of-type]:!pt-10 lg:[&>*>section:first-of-type]:!pt-12">{children}</main>
      <Footer />
    </div>
  )
}

export const App: React.FC = () => {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <PageViewTracker />
        <CookieBanner />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product" element={<Product />} />
            <Route path="/features" element={<Features />} />
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </HelmetProvider>
  )
}

export default App