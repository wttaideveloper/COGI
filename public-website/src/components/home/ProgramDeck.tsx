import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Program } from '@/types'
import { programImage } from '@/lib/programImages'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Programs as a deck of cards (review, 16 Dec 2026): the cards start stacked in the middle and
 * open out to both sides as the visitor scrolls the section into view. The scroll position sets
 * --deck (0 = stacked, 1 = spread), so the motion follows the scroll in both directions.
 * With reduced motion, and on small screens, the cards are simply laid out.
 */
export function ProgramDeck({ programs }: { programs: Program[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (reduced) {
      node.style.setProperty('--deck', '1')
      return undefined
    }
    let frame = 0
    const update = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      const vh = window.innerHeight
      // Starts opening when the deck's top reaches the bottom fifth of the screen and is fully
      // open by the time it reaches the upper third.
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.5)))
      node.style.setProperty('--deck', progress.toFixed(3))
    }
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduced, programs.length])

  if (!programs.length) return null
  const middle = (programs.length - 1) / 2

  return (
    <div ref={ref} className="program-deck" style={{ '--count': programs.length } as CSSProperties}>
      {programs.map((area, i) => (
        <Link
          key={area.id}
          to={`/programs/${area.slug}`}
          className="program-deck-card"
          style={{ '--offset': i - middle, '--i': i } as CSSProperties}
        >
          <img src={programImage(area.slug, i, area.imageUrl)} alt="" loading="lazy" decoding="async" />
          <span className="program-deck-shade" aria-hidden="true" />
          <span className="program-deck-copy">
            <span className="program-deck-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="program-deck-title">{area.title}</span>
            {area.summary ? <span className="program-deck-summary">{area.summary}</span> : null}
            <span className="program-deck-more">Learn more <span aria-hidden="true">→</span></span>
          </span>
        </Link>
      ))}
    </div>
  )
}
