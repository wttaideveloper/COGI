import { Link } from 'react-router-dom'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Testimonial } from '@/types'
import { testimonialAnchor } from '@/api/testimonials'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** One accent per card so neighbouring testimonials are easy to tell apart. */
const ACCENTS = ['#2a6f9a', '#b8632a', '#3c7a58', '#7a4c9c', '#a83d5b']
/** Seconds each card takes to drift past; the loop length scales with the number of cards. */
const SECONDS_PER_CARD = 9

function initialsOf(author: string) {
  return author.replace(/^(Dr|Mr|Mrs|Ms|Rev)\.?\s+/i, '').split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()
}

export function TestimonialPortrait({ testimonial, className = '' }: { testimonial: Testimonial; className?: string }) {
  return testimonial.photoUrl ? (
    <img src={testimonial.photoUrl} alt="" loading="lazy" draggable={false} className={`testimonial-portrait ${className}`} />
  ) : (
    <span className={`testimonial-portrait testimonial-portrait-empty ${className}`} aria-hidden="true">{initialsOf(testimonial.author)}</span>
  )
}

function firstSentence(text: string) {
  return text.split(/(?<=[.!?])\s/)[0]
}

type HrefFor = (item: Testimonial) => string
const testimonialsPageHref: HrefFor = item => `/resources/testimonials#${testimonialAnchor(item)}`

function TestimonialCard({ item, index, hidden, hrefFor }: { item: Testimonial; index: number; hidden?: boolean; hrefFor: HrefFor }) {
  return (
    <Link
      to={hrefFor(item)}
      className="testimonial-card"
      style={{ ['--accent' as string]: ACCENTS[index % ACCENTS.length] } as CSSProperties}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `Read ${item.author}'s testimonial`}
      draggable={false}
    >
      <div className="testimonial-card-visual">
        {item.photoUrl ? (
          <img src={item.photoUrl} alt="" loading="lazy" draggable={false} className="testimonial-card-photo" />
        ) : (
          <span className="testimonial-card-initials" aria-hidden="true">{initialsOf(item.author)}</span>
        )}
        <span className="testimonial-card-mark" aria-hidden="true">“</span>
        {item.program ? <span className="testimonial-card-badge">{item.program}</span> : null}
      </div>
      <div className="testimonial-card-body">
        <h3 className="testimonial-card-caption">{item.caption || `“${firstSentence(item.quote)}”`}</h3>
        {item.caption ? <p className="testimonial-card-excerpt">{item.quote}</p> : null}
        <div className="testimonial-card-foot">
          <span className="testimonial-card-name">{item.author}</span>
          <span className="testimonial-card-more">Read more <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </Link>
  )
}

/**
 * Homepage testimonials as a strip that drifts continuously. It pauses on hover, on keyboard
 * focus and with the Pause button; the arrows move it one card back or forward (review,
 * 17 Dec 2026). With reduced motion it does not drift, and the arrows and swiping still work.
 * Each card opens the full testimonial on the Testimonials page.
 */
export function TestimonialThumbnails({ items, hrefFor = testimonialsPageHref }: { items: Testimonial[]; hrefFor?: HrefFor }) {
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const holdUntil = useRef(0)
  // Each story appears once (client, 17 Dec 2026). When all the cards fit on screen they sit still
  // in a row; only when they do not fit does the strip loop, and then the one copy that makes the
  // loop seamless is always off screen, so no photo is seen twice at the same time.
  const [fits, setFits] = useState(true)
  useEffect(() => {
    const node = viewport.current
    if (!node) return undefined
    const measure = () => {
      const card = node.querySelector<HTMLElement>('.testimonial-marquee-item')
      const track = node.querySelector<HTMLElement>('.testimonial-marquee-track')
      if (!card || !track) return
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      setFits(items.length * (card.getBoundingClientRect().width + gap) - gap <= node.clientWidth + 1)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [items.length])
  const looping = items.length > 1 && !fits
  const moving = !reduced && looping
  const half = items
  const sets = looping ? [0, 1] : [0]

  // Drift: move the strip a little every frame and wrap round after the first half.
  useEffect(() => {
    const node = viewport.current
    if (!node || !moving || paused || hovered) return undefined
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const halfWidth = node.scrollWidth / 2
      if (now > holdUntil.current && halfWidth > 0) {
        const speed = halfWidth / (half.length * SECONDS_PER_CARD * 1000)
        let next = node.scrollLeft + speed * dt
        if (next >= halfWidth) next -= halfWidth
        node.scrollLeft = next
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [moving, paused, hovered, half.length])

  const step = (direction: 1 | -1) => {
    const node = viewport.current
    if (!node) return
    const card = node.querySelector<HTMLElement>('.testimonial-marquee-item')
    const width = card ? card.getBoundingClientRect().width : node.clientWidth * 0.8
    const halfWidth = looping ? node.scrollWidth / 2 : 0
    // Wrap first so the strip never runs out of cards in either direction.
    if (looping && direction < 0 && node.scrollLeft - width < 0) node.scrollLeft += halfWidth
    if (looping && direction > 0 && node.scrollLeft + width >= halfWidth) node.scrollLeft -= halfWidth
    holdUntil.current = performance.now() + 700
    node.scrollBy({ left: direction * width, behavior: reduced ? 'auto' : 'smooth' })
  }

  if (!items.length) return null

  return (
    <div className="testimonial-marquee" data-moving={moving} data-paused={paused} data-fits={!looping} role="region" aria-label="Testimonials">
      {/* Arrows sit on the left and right of the photos (client, 17 Dec 2026). */}
      <div className="story-stage">
      {looping ? (
        <>
          <span className="story-side story-side-prev"><button type="button" className="story-arrow" onClick={() => step(-1)} aria-label="Previous testimonial">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button></span>
          <span className="story-side story-side-next"><button type="button" className="story-arrow" onClick={() => step(1)} aria-label="Next testimonial">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button></span>
        </>
      ) : null}
      <div
        ref={viewport}
        className="testimonial-marquee-viewport"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false) }}
      >
        <ul className="testimonial-marquee-track">
          {sets.flatMap(set => half.map((item, position) => {
            const copy = set > 0
            return (
              <li key={`${set}-${position}-${item.id}`} className="testimonial-marquee-item" aria-hidden={copy || undefined}>
                <TestimonialCard item={item} index={position % items.length} hidden={copy} hrefFor={hrefFor} />
              </li>
            )
          }))}
        </ul>
      </div>
      </div>
      {moving ? (
        <div className="story-controls">
          {moving ? (
            <button type="button" className="story-pause" onClick={() => setPaused(value => !value)} aria-pressed={paused}>
              {paused ? 'Play' : 'Pause'}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
