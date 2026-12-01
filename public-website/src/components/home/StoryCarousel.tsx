import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Story } from '@/types'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ADVANCE_MS = 5000

type FocusCarouselProps<T> = {
  items: T[]
  label: string
  itemLabel: (item: T) => string
  getKey: (item: T) => string
  /** Renders the slide's single link; `tabIndex` and `onFocus` must be passed through to it. */
  renderSlide: (item: T, link: { tabIndex?: number; onFocus: () => void }, itemIndex: number) => ReactNode
  /** 'coverflow' turns the neighbouring cards away in 3D as the track moves. */
  variant?: 'flat' | 'coverflow'
}

/**
 * Centred, looping track. The list is rendered three times so the track can keep
 * moving in one direction; after each move past the middle copy it silently re-centres.
 */
export function FocusCarousel<T>({ items: stories, label, itemLabel, getKey, renderSlide, variant = 'flat' }: FocusCarouselProps<T>) {
  const reduced = useReducedMotion()
  const count = stories.length
  const loop = count > 1
  const [position, setPosition] = useState(loop ? count : 0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const swipe = useRef<number | null>(null)
  const active = count ? ((position % count) + count) % count : 0

  const go = useCallback((next: number) => {
    setAnimate(true)
    setPosition(next)
  }, [])
  const step = useCallback((delta: number) => {
    setAnimate(true)
    setPosition(current => Math.max(0, Math.min(count * 3 - 1, current + delta)))
  }, [count])

  useEffect(() => {
    if (!loop || paused || hovering || reduced) return
    const timer = window.setTimeout(() => step(1), ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [loop, paused, hovering, reduced, position, step])

  // Re-enable transitions on the frame after a silent re-centre.
  useEffect(() => {
    if (animate) return
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)))
    return () => cancelAnimationFrame(frame)
  }, [animate])

  const recentre = () => {
    if (!loop || (position >= count && position < count * 2)) return
    setAnimate(false)
    setPosition(count + active)
  }

  if (!count) return null
  const slides = loop ? [...stories, ...stories, ...stories] : stories

  return (
    <div
      className={variant === 'coverflow' ? 'story-carousel story-carousel--coverflow' : 'story-carousel'}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovering(false) }}
    >
      <div
        className="story-viewport"
        onPointerDown={event => { swipe.current = event.clientX }}
        onPointerUp={event => {
          if (swipe.current == null) return
          const distance = event.clientX - swipe.current
          swipe.current = null
          if (Math.abs(distance) > 48) step(distance < 0 ? 1 : -1)
        }}
      >
        <div
          className="story-rail"
          data-animate={animate && !reduced}
          style={{ ['--story-index' as string]: position }}
          onTransitionEnd={event => { if (event.target === event.currentTarget) recentre() }}
          aria-live={paused || hovering ? 'polite' : 'off'}
        >
          {slides.map((story, index) => {
            const isActive = index === position
            const isClone = loop && (index < count || index >= count * 2)
            const offset = Math.max(-3, Math.min(3, index - position))
            return (
              <article
                key={`${getKey(story)}-${index}`}
                className="story-slide"
                data-active={isActive}
                data-side={offset < 0 ? 'before' : offset > 0 ? 'after' : undefined}
                style={{ ['--offset' as string]: offset }}
                aria-hidden={isClone || undefined}
                aria-roledescription="slide"
                aria-label={isClone ? undefined : `${(index % count) + 1} of ${count}: ${itemLabel(story)}`}
                onClickCapture={event => {
                  // A dimmed card first slides into focus; a second click opens it.
                  if (isActive) return
                  event.preventDefault()
                  go(index)
                }}
              >
                {renderSlide(story, { tabIndex: isClone ? -1 : undefined, onFocus: () => { if (!isActive) go(index) } }, count ? index % count : index)}
              </article>
            )
          })}
        </div>
      </div>

      {loop ? (
        <div className="story-controls">
          <button type="button" className="story-arrow" onClick={() => step(-1)} aria-label="Previous">←</button>
          <div className="story-dots" role="group" aria-label={`Choose: ${label}`}>
            {stories.map((story, index) => (
              <button
                key={getKey(story)}
                type="button"
                className="story-dot"
                aria-label={`Show ${index + 1}: ${itemLabel(story)}`}
                aria-current={index === active || undefined}
                onClick={() => go(count + index)}
              >
                {index === active && !paused && !hovering && !reduced ? <span key={position} className="story-dot-progress" style={{ animationDuration: `${ADVANCE_MS}ms` }} /> : null}
              </button>
            ))}
          </div>
          <button type="button" className="story-arrow" onClick={() => step(1)} aria-label="Next">→</button>
          {!reduced ? (
            <button type="button" className="story-pause" onClick={() => setPaused(value => !value)} aria-pressed={paused}>
              {paused ? 'Play' : 'Pause'}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export function StoryCarousel({ stories }: { stories: Story[] }) {
  return (
    <FocusCarousel
      items={stories}
      label="Stories of transformation"
      itemLabel={story => story.title}
      getKey={story => story.id}
      renderSlide={(story, link) => (
        <Link to={story.type === 'written' ? `/resources/stories#${story.slug}` : `/resources/stories/${story.slug}`} {...link}>
          <div className="story-slide-media">
            {story.imageUrl ? <img src={story.imageUrl} alt="" loading="lazy" draggable={false} /> : null}
            {story.type === 'video' ? <span className="story-slide-badge">Video story</span> : null}
          </div>
          <div className="p-6">
            <p className="text-sm text-accent-ink">{[story.country, story.program].filter(Boolean).join(' · ')}</p>
            <h3 className="mt-2 font-display text-2xl text-teal-deep">{story.title}</h3>
            <p className="story-slide-summary mt-3 text-ink-muted">{story.summary}</p>
            <span className="mt-4 block font-semibold text-teal-deep">{story.type === 'video' ? 'Watch full story' : 'Read story'} →</span>
          </div>
        </Link>
      )}
    />
  )
}
