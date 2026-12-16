import { Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { SkipToContent } from './SkipToContent'
import { WhatsAppWidget } from './WhatsAppWidget'

/**
 * Scrolls to the top on a new page, or to the #section in the link (e.g. Where We Serve,
 * /#map). Runs on every click, even of the same link again, and settles on the section
 * once the images above it have loaded (fix, review 16 Dec 2026).
 */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      return undefined
    }
    const id = decodeURIComponent(hash.slice(1))
    const timers: number[] = []
    let tries = 0
    const go = (behavior: ScrollBehavior) => {
      const el = document.getElementById(id)
      if (!el) {
        if (tries++ < 20) timers.push(window.setTimeout(() => go(behavior), 150))
        return
      }
      el.scrollIntoView({ behavior, block: 'start' })
      // Images above the section can still be loading and push it down: check again.
      for (const delay of [900, 2000]) {
        timers.push(window.setTimeout(() => {
          const top = el.getBoundingClientRect().top
          const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
          if (Math.abs(top - margin) > 24) el.scrollIntoView({ behavior: 'auto', block: 'start' })
        }, delay))
      }
    }
    go('smooth')
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [pathname, hash, key])
  return null
}

export function MainLayout() {
  return (
    <>
      <SkipToContent />
      <ScrollToTop />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  )
}
