import { Link } from 'react-router-dom'
import { useState, type CSSProperties } from 'react'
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
 * focus and with the Pause button; with reduced motion it becomes a still, swipeable row.
 * Each card opens the full testimonial on the Testimonials page.
 */
export function TestimonialThumbnails({ items, hrefFor = testimonialsPageHref }: { items: Testimonial[]; hrefFor?: HrefFor }) {
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  if (!items.length) return null
  const moving = !reduced && items.length > 1
  // Each half repeats the cards until it is wider than any screen; two identical halves then
  // loop seamlessly. Only the first copy of each card is exposed to assistive tech and keyboard.
  const perHalf = moving ? Math.max(1, Math.ceil(8 / items.length)) : 1
  const half = Array.from({ length: perHalf }, () => items).flat()
  const sets = moving ? [0, 1] : [0]

  return (
    <div className="testimonial-marquee" data-moving={moving} data-paused={paused} role="region" aria-label="Testimonials">
      <div className="testimonial-marquee-viewport">
        <ul className="testimonial-marquee-track" style={{ ['--marquee-duration' as string]: `${half.length * SECONDS_PER_CARD}s` }}>
          {sets.flatMap(set => half.map((item, position) => {
            const copy = set > 0 || position >= items.length
            return (
              <li key={`${set}-${position}-${item.id}`} className="testimonial-marquee-item" aria-hidden={copy || undefined}>
                <TestimonialCard item={item} index={position % items.length} hidden={copy} hrefFor={hrefFor} />
              </li>
            )
          }))}
        </ul>
      </div>
      {moving ? (
        <div className="story-controls">
          <button type="button" className="story-pause" onClick={() => setPaused(value => !value)} aria-pressed={paused}>
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      ) : null}
    </div>
  )
}
