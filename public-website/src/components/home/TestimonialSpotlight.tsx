import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { clsx } from 'clsx'
import type { Testimonial } from '@/types'
import { testimonialAnchor } from '@/api/testimonials'
import { TestimonialPortrait } from '@/components/home/TestimonialThumbnails'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ROTATE_MS = 7000

/**
 * Homepage testimonials (16 Dec 2026): one testimonial in the spotlight at a time, with the
 * people as a row of portraits to switch between. Every testimonial keeps its anchor
 * (e.g. #joash), so "Read more" links still land on the right person.
 */
export function TestimonialSpotlight({ items }: { items: Testimonial[] }) {
  const { hash } = useLocation()
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  // A Read more link (/#anchor) brings that person into the spotlight.
  const anchors = items.map(item => testimonialAnchor(item)).join('|')
  useEffect(() => {
    const index = anchors.split('|').indexOf(hash.slice(1))
    if (index >= 0) setActive(index)
  }, [hash, anchors])

  useEffect(() => {
    if (reduced || paused || items.length < 2) return undefined
    const timer = window.setTimeout(() => setActive(current => (current + 1) % items.length), ROTATE_MS)
    return () => window.clearTimeout(timer)
  }, [active, paused, reduced, items.length])

  if (!items.length) return null
  // Choosing a person restarts the timer; rotation carries on from there.
  const go = (index: number) => setActive((index + items.length) % items.length)

  return (
    <div
      className="spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}
    >
      <div className="spotlight-stage" aria-live={paused ? 'polite' : 'off'}>
        {items.map((item, index) => (
          <article
            key={item.id}
            id={testimonialAnchor(item)}
            tabIndex={-1}
            className="spotlight-slide testimonial-full"
            data-active={index === active}
            aria-hidden={index !== active}
          >
            <div className="spotlight-portrait">
              <TestimonialPortrait testimonial={item} className="spotlight-photo" />
            </div>
            <div className="spotlight-copy">
              {item.caption ? <h3 className="spotlight-caption">{item.caption}</h3> : null}
              <blockquote className="spotlight-quote"><p>{item.quote}</p></blockquote>
              <footer className="spotlight-meta">
                <cite>{item.author}</cite>
                {[item.role, item.program, item.country].filter(Boolean).length ? (
                  <span>{[item.role, item.program, item.country].filter(Boolean).join(' · ')}</span>
                ) : null}
              </footer>
            </div>
          </article>
        ))}
      </div>

      {items.length > 1 ? (
        <div className="spotlight-controls">
          <button type="button" className="spotlight-arrow" aria-label="Previous testimonial" onClick={() => go(active - 1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="spotlight-people" role="tablist" aria-label="Choose a testimonial">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={item.author}
                title={item.author}
                className={clsx('spotlight-person', index === active && 'is-active')}
                onClick={() => go(index)}
              >
                <TestimonialPortrait testimonial={item} className="spotlight-person-photo" />
              </button>
            ))}
          </div>
          <button type="button" className="spotlight-arrow" aria-label="Next testimonial" onClick={() => go(active + 1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      ) : null}
      {!reduced && !paused && items.length > 1 ? <div key={active} className="spotlight-progress" style={{ animationDuration: `${ROTATE_MS}ms` }} aria-hidden="true" /> : null}
    </div>
  )
}
