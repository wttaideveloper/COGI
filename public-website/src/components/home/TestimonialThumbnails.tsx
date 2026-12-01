import { Link } from 'react-router-dom'
import type { Testimonial } from '@/types'
import { testimonialAnchor } from '@/api/testimonials'
import { FocusCarousel } from '@/components/home/StoryCarousel'

export function TestimonialPortrait({ testimonial, className = '' }: { testimonial: Testimonial; className?: string }) {
  const initials = testimonial.author.replace(/^(Dr|Mr|Mrs|Ms|Rev)\.?\s+/i, '').split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()
  return testimonial.photoUrl ? (
    <img src={testimonial.photoUrl} alt="" loading="lazy" draggable={false} className={`testimonial-portrait ${className}`} />
  ) : (
    <span className={`testimonial-portrait testimonial-portrait-empty ${className}`} aria-hidden="true">{initials}</span>
  )
}

/** Homepage thumbnails; each "Read more" jumps to the full testimonial on the Testimonials page. */
export function TestimonialThumbnails({ items }: { items: Testimonial[] }) {
  return (
    <FocusCarousel
      items={items}
      label="Testimonials"
      itemLabel={item => item.author}
      getKey={item => item.id}
      renderSlide={(item, link) => (
        <Link to={`/resources/testimonials#${testimonialAnchor(item)}`} className="testimonial-thumb" {...link}>
          <div className="testimonial-thumb-head">
            <TestimonialPortrait testimonial={item} />
            <div>
              <p className="font-semibold text-teal-deep">{item.author}</p>
              {item.program ? <p className="text-sm text-accent-ink">{item.program}</p> : null}
            </div>
          </div>
          <h3 className="testimonial-thumb-caption">{item.caption || `“${item.quote.split(/(?<=[.!?])\s/)[0]}”`}</h3>
          {item.caption ? <p className="story-slide-summary mt-3 text-ink-muted">“{item.quote}”</p> : null}
          <span className="mt-5 block font-semibold text-teal-deep">Read more →</span>
        </Link>
      )}
    />
  )
}
