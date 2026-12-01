import { MediaPreview } from '@/components/ui/MediaPreview'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getTestimonials, testimonialAnchor } from '@/api/testimonials'
import { SEO } from '@/components/ui/SEO'
import { PageHero, Skeleton } from '@/components/ui/Card'
import { TestimonialPortrait } from '@/components/home/TestimonialThumbnails'
import { useSiteConfig } from '@/contexts/SiteConfigContext'

export function TestimonialsPage() {
  const { data: testimonials, isLoading } = useQuery({ queryKey: ['testimonials'], queryFn: getTestimonials })
  const { copy } = useSiteConfig()
  const { hash } = useLocation()
  const page = copy.testimonials
  const written = (testimonials ?? []).filter(t => t.mediaType !== 'video' || !t.videoUrl)
  const videos = (testimonials ?? []).filter(t => t.mediaType === 'video' && t.videoUrl)

  // Homepage "Read more" links land on #name once the testimonials have loaded.
  useEffect(() => {
    if (!hash || isLoading) return
    const node = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!node) return
    const timer = window.setTimeout(() => {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' })
      node.focus({ preventScroll: true })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [hash, isLoading])

  return (
    <>
      <SEO title={page.heroTitle} path="/resources/testimonials" />
      <PageHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="mx-auto max-w-4xl px-4 py-14 md:py-20">
        {isLoading ? (
          <div className="space-y-8">{[1, 2, 3].map(i => <Skeleton key={i} className="h-56" />)}</div>
        ) : (
          <>
            {written.length ? (
              <nav className="testimonial-index" aria-label="Testimonials on this page">
                {written.map(t => <a key={t.id} href={`#${testimonialAnchor(t)}`}>{t.author}</a>)}
              </nav>
            ) : null}

            <div className="testimonial-list">
              {written.map(t => (
                <article key={t.id} id={testimonialAnchor(t)} tabIndex={-1} className="testimonial-full">
                  <TestimonialPortrait testimonial={t} className="testimonial-full-portrait" />
                  <div>
                    {t.caption ? <h2 className="testimonial-full-caption">{t.caption}</h2> : null}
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

            {videos.length ? (
              <section className="mt-16">
                <h2 className="font-display text-3xl text-teal-deep">Video testimonials</h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {videos.map(t => (
                    <div key={`video-${t.id}`} id={testimonialAnchor(t)} className="overflow-hidden rounded-xl border border-mist-dark bg-white">
                      <MediaPreview video src={t.videoUrl!} alt={t.author} className="relative aspect-video w-full overflow-hidden bg-black" />
                      <div className="p-5">
                        <p className="font-semibold text-teal-deep">{t.author}</p>
                        {t.caption ? <p className="text-sm text-ink-muted">{t.caption}</p> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            {!written.length && !videos.length ? <p role="status">Testimonials will appear here soon.</p> : null}
          </>
        )}
      </div>
    </>
  )
}
