import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import type { Testimonial } from '@/types'
import { testimonialAnchor } from '@/api/testimonials'
import { FocusCarousel } from '@/components/home/StoryCarousel'

/** One accent per card so neighbouring testimonials are easy to tell apart. */
const ACCENTS = ['#2a6f9a', '#b8632a', '#3c7a58', '#7a4c9c', '#a83d5b']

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

/** Homepage thumbnails; each "Read more" jumps to the full testimonial on the Testimonials page. */
export function TestimonialThumbnails({ items }: { items: Testimonial[] }) {
  return (
    <FocusCarousel
      items={items}
      label="Testimonials"
      variant="coverflow"
      itemLabel={item => item.author}
      getKey={item => item.id}
      renderSlide={(item, link, index) => (
        <Link
          to={`/resources/testimonials#${testimonialAnchor(item)}`}
          className="testimonial-card"
          style={{ ['--accent' as string]: ACCENTS[index % ACCENTS.length] } as CSSProperties}
          {...link}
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
      )}
    />
  )
}
