import type { Testimonial } from '@/types'
import { testimonialAnchor } from '@/api/testimonials'
import { TestimonialPortrait } from '@/components/home/TestimonialThumbnails'

/**
 * Every full written testimonial, each with its own anchor (e.g. #joash) so "Read more"
 * links land on it. Used on the homepage and on the Testimonials page.
 */
/** Briefly highlights the testimonial a Read more link landed on. */
export function highlightTestimonial(node: HTMLElement) {
  if (!node.classList.contains('testimonial-full')) return
  node.focus({ preventScroll: true })
  node.dataset.highlight = 'true'
  window.setTimeout(() => { delete node.dataset.highlight }, 4000)
}

export function TestimonialList({ items, headingLevel = 'h2' }: { items: Testimonial[]; headingLevel?: 'h2' | 'h3' }) {
  const Caption = headingLevel
  if (!items.length) return null
  return (
    <>
      <nav className="testimonial-index" aria-label="Jump to a testimonial">
        {items.map(t => <a key={t.id} href={`#${testimonialAnchor(t)}`}>{t.author}</a>)}
      </nav>
      <div className="testimonial-list">
        {items.map(t => (
          <article key={t.id} id={testimonialAnchor(t)} tabIndex={-1} className="testimonial-full">
            <TestimonialPortrait testimonial={t} className="testimonial-full-portrait" />
            <div>
              {t.caption ? <Caption className="testimonial-full-caption">{t.caption}</Caption> : null}
              <blockquote className="testimonial-full-quote"><p>{t.quote}</p></blockquote>
              <footer className="mt-5">
                <cite className="not-italic font-semibold text-teal-deep">{t.author}</cite>
                {t.role ? <span className="text-ink-muted"> · {t.role}</span> : null}
                {(t.country || t.program) ? <p className="mt-1 text-sm text-accent-ink">{[t.program, t.country].filter(Boolean).join(' · ')}</p> : null}
              </footer>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
