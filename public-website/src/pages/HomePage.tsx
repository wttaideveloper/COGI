import { StoryCarousel } from '@/components/home/StoryCarousel'
import { UpcomingEvents } from '@/components/home/UpcomingEvents'
import { HeroBackground } from '@/components/home/HeroBackground'
import { getPrograms } from '@/api/programs'
import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { getHomepage } from '@/api/homepage'
import { getStories } from '@/api/stories'
import { getTestimonials } from '@/api/testimonials'
import { getLocations } from '@/api/locations'
import { SEO } from '@/components/ui/SEO'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading, Skeleton, ErrorState } from '@/components/ui/Card'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { WhereWeServeSection } from '@/components/home/WhereWeServeSection'
import { CustomHomeSection, SplitBand, isCustomHomeSection, isSplitHomeSection } from '@/components/home/CustomSection'
import { TestimonialThumbnails } from '@/components/home/TestimonialThumbnails'
import { homepageTestimonials, testimonialAnchor } from '@/api/testimonials'
import { TestimonialList, highlightTestimonial } from '@/components/home/TestimonialList'
import { siteImages } from '@/data/siteCopy'
import { MediaPreview } from '@/components/ui/MediaPreview'
import { programImage } from '@/lib/programImages'

const methodImages = [siteImages.enable, siteImages.train, siteImages.support]

export function HomePage() {

  const reduced = useReducedMotion()
  const site = useSiteConfig()
  const [searchParams] = useSearchParams()
  const { hash } = useLocation()
  const { data: homepage, isLoading, isError, refetch } = useQuery({ queryKey: ['homepage'], queryFn: getHomepage })
  const { data: programs } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })
  const { data: stories } = useQuery({ queryKey: ['stories'], queryFn: getStories })
  const { data: testimonials } = useQuery({ queryKey: ['testimonials'], queryFn: getTestimonials })
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: getLocations })
  const locationParam = searchParams.get('location')
  const [activeCountry, setActiveCountry] = useState<string | null>(locationParam)

  useEffect(() => {
    if (locationParam) setActiveCountry(locationParam)
  }, [locationParam])

  useEffect(() => {
    if (isLoading) return
    const target = locationParam ? 'map' : hash.slice(1)
    if (!target) return
    const node = document.getElementById(target)
    if (!node) return
    const timer = window.setTimeout(() => {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' })
      highlightTestimonial(node)
    }, 80)
    return () => window.clearTimeout(timer)
  }, [isLoading, locationParam, locations, hash])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-16">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (isError || !homepage) {
    return <div className="mx-auto max-w-7xl px-4 py-16"><ErrorState message="Unable to load homepage." onRetry={() => refetch()} /></div>
  }

  const copy = site.copy.homepage
  const matchedStories = stories?.filter((s) => homepage.storiesTeaser.featuredStoryIds.includes(s.id)) ?? []
  const featuredStories = [...matchedStories, ...(stories || []).filter(story => !matchedStories.some(item => item.id === story.id))]
  const heroHeadline = site.homepage.heroHeadline || homepage.hero.headline
  // An empty sub-line saved in the admin hides it; only a missing value falls back to the default.
  const heroIntro = site.homepage.heroIntro ?? homepage.hero.intro
  const heroHeadlineSize = site.homepage.heroHeadlineSize || 56
  const heroHeadlineCase = site.homepage.heroHeadlineCase || 'uppercase'
  const primaryCtaLabel = site.homepage.primaryCtaLabel || homepage.hero.primaryCta.label
  const primaryCtaHref = site.homepage.primaryCtaHref || homepage.hero.primaryCta.href
  const missionTitle = site.homepage.missionTitle || homepage.mission.title
  const missionStatement = site.homepage.missionStatement || homepage.mission.statement
  const missionScripture = site.homepage.missionScripture || homepage.mission.scripture
  const heroVideo = site.homepage.heroVideoUrl || ''
  const placeholderClip = /\.(mp4|webm)$/i.test(heroVideo) ? heroVideo : ''
  const impactStats =site.homepage.impactStats?.length ? site.homepage.impactStats : homepage.impactStats
  const orderedSections = [...(site.homepage.sections?.length ? site.homepage.sections : [
    { id: 'hero', label: 'Hero', enabled: true, order: 1, summary: '' },
    { id: 'newsletterBanner', label: 'Gold banner', enabled: true, order: 2, summary: '' },
    { id: 'legacy', label: 'Legacy', enabled: true, order: 3, summary: '' },
    { id: 'video', label: 'Video', enabled: true, order: 4, summary: '' },
    { id: 'mission', label: 'Mission', enabled: true, order: 5, summary: '' },
    { id: 'splitPrograms', label: 'Programs', enabled: true, order: 6, summary: '' },
    { id: 'splitStories', label: 'Stories', enabled: true, order: 7, summary: '' },
    { id: 'methods', label: 'Methods', enabled: true, order: 8, summary: '' },
    { id: 'impact', label: 'Impact', enabled: true, order: 9, summary: '' },
    { id: 'portfolio', label: 'Portfolio', enabled: true, order: 10, summary: '' },
    { id: 'map', label: 'Map', enabled: true, order: 11, summary: '' },
    { id: 'stories', label: 'Stories', enabled: true, order: 12, summary: '' },
    { id: 'testimonials', label: 'Testimonials', enabled: true, order: 13, summary: '' },
    { id: 'events', label: 'Events', enabled: true, order: 14, summary: '' },
    { id: 'newsletter', label: 'Newsletter', enabled: true, order: 14, summary: '' },
    { id: 'donate', label: 'Donate', enabled: true, order: 15, summary: '' },
    { id: 'faith', label: 'Faith', enabled: true, order: 16, summary: '' },
  ])]
    .sort((a, b) => a.order - b.order)
    .filter((section) => section.enabled !== false)
  const testimonialsOnHome = orderedSections.some((section) => section.id === 'testimonials')
  const writtenTestimonials = (testimonials ?? []).filter((t) => t.mediaType !== 'video' || !t.videoUrl)


  return (
    <div className="home-experience">
      <SEO description={heroIntro || homepage.hero.intro} />
      {orderedSections.map((section) => {
        if (isCustomHomeSection(section)) return <CustomHomeSection key={section.id} section={section} />
        if (isSplitHomeSection(section)) {
          return (
            <SplitBand
              key={section.id}
              section={section}
              tone={section.id === 'splitStories' ? 'mist' : 'white'}
            />
          )
        }
        if (section.id === 'hero') return (
      <section key="hero" className="home-scroll-scene home-hero-light" data-entrance={'animation' in section ? section.animation : undefined} aria-label="Welcome">
        <div className="home-scroll-stage">
        <div className="home-scene-backdrop" aria-hidden="true" />
          <div className="hero-cover-media">
            <HeroBackground mode={site.homepage.heroMedia || 'images'} videoUrl={site.homepage.heroVideoUrl} poster={site.homepage.heroImageUrl} slides={site.homepage.heroSlides || []} intervalMs={(site.homepage.heroSlideDuration ?? 6) * 1000} reduced={reduced} />
          </div>
        <div className="home-scroll-layout">
          <div className="home-scroll-copy">
          {/* Text sits directly over the video, no panel (review, 10 Dec 2026). */}
          <div className="hero-glass">
            <h1
              className="font-display font-bold leading-[1.02] tracking-wide"
              style={{
                fontSize: `clamp(2rem, 4.4vw, ${heroHeadlineSize}px)`,
                textTransform: heroHeadlineCase === 'lowercase' ? 'lowercase' : heroHeadlineCase === 'as-typed' ? 'none' : 'uppercase',
              }}
            >
              {heroHeadline}
            </h1>
            {heroIntro ? <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#2f4659] md:text-xl">{heroIntro}</p> : null}
            <div className="pointer-events-auto mt-8 flex w-fit flex-wrap items-center gap-6">
              <ButtonLink to={primaryCtaHref} size="lg" className="rounded-sm uppercase tracking-[0.22em]">
                {primaryCtaLabel}
              </ButtonLink>
              {copy.secondaryCtaLabel ? (
                <Link to={copy.secondaryCtaHref} className="text-sm font-bold uppercase tracking-[0.18em] text-[#16324a] underline-offset-4 hover:underline">
                  {copy.secondaryCtaLabel}
                </Link>
              ) : null}
            </div>
          </div>
          </div>

        </div>
        </div>
      </section>
        )
        if (section.id === 'newsletterBanner') return (
      <section key="newsletterBanner" className="home-dispatch border-y border-mist-dark bg-white py-16 text-teal-deep">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 md:grid-cols-2 md:items-center">
          <div className="text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.28em]">{copy.eyebrow}</p>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">{copy.newsletterBannerTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed">{copy.newsletterBannerBody}</p>
            <ButtonLink to="/resources/stories" className="mt-8 rounded-sm uppercase tracking-[0.2em]">
              {copy.newsletterBannerCta}
            </ButtonLink>
          </div>
          <div className="border border-mist-dark bg-white p-6 text-left text-ink">
            <p className="mb-4 text-sm font-semibold text-teal-deep">Subscribe for stories and events</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
        )
        if (section.id === 'legacy') return (
      <section key="legacy" className="home-legacy border-y border-mist-dark bg-white py-14 md:py-20">
        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center text-ink">
              <h2 className="font-display text-4xl font-bold uppercase tracking-wide text-teal-deep md:text-6xl">{copy.legacyTitle}</h2>
              <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-ink-muted">{copy.legacyBody}</p>
        </div>
      </section>
        )
        if (section.id === 'video') return (
          <section key="video" id="intro-video" className="mx-auto max-w-5xl scroll-mt-28 px-4 py-16">
            <SectionHeading title={copy.videoTitle} subtitle={copy.videoDescription || undefined} />
            {copy.videoUrl ? <MediaPreview video src={copy.videoUrl} poster={copy.videoImageUrl || siteImages.videoThumb} alt={copy.videoTitle} className="aspect-video w-full" /> : (
              <figure>
                <div className="intro-video-placeholder relative overflow-hidden rounded-2xl bg-mist shadow-lg">
                  {placeholderClip ? (
                    <video src={`${placeholderClip}#t=6`} poster={copy.videoImageUrl || siteImages.videoThumb} preload="metadata" muted playsInline aria-label="Still from our stock footage, standing in for the introductory film" className="aspect-video w-full object-cover" />
                  ) : (
                    <img src={copy.videoImageUrl || siteImages.videoThumb} alt="A COGI training session" className="aspect-video w-full object-cover" loading="lazy" />
                  )}
                  <span className="intro-video-play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/75 to-transparent px-6 pb-5 pt-16 text-white">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em]">Introduction film</p>
                      <p className="mt-1 font-display text-2xl md:text-3xl">{copy.videoPlaceholderTitle || 'Our story, coming soon'}</p>
                    </div>                  </div>
                </div>
              </figure>
            )}
          </section>
        )
        if (section.id === 'mission') return (
      <section key="mission" className="home-mission bg-white py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent-ink">{missionTitle}</p>
            <p className="mt-6 font-display text-2xl leading-relaxed text-ink md:text-3xl">{missionStatement}</p>
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-teal-deep">{missionScripture}</p>
          </div>
        </div>
      </section>
        )
        if (section.id === 'methods') return (
      <section key="methods" className="home-methods bg-mist py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-accent-ink">{copy.methodsTitle}</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-center font-display text-3xl font-semibold text-teal-deep md:text-5xl">
            {copy.methodsSubtitle}
          </h2>
          <ol className="method-path mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(copy.methods || homepage.methods).map((method, i) => (
              <li key={method.id} className="method-step flex flex-col overflow-hidden rounded-xl border border-mist-dark bg-white">
                <MediaPreview src={method.imageUrl ?? methodImages[i] ?? siteImages.missionField} alt={method.title} className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col p-6">
                  <span className="method-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-teal-deep">{method.title}</h3>
                  {method.subtitle && <p className="mt-1 text-sm font-semibold text-accent-ink">{method.subtitle}</p>}
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{method.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
        )
        if (section.id === 'impact') return (
      <section key="impact" className="home-impact impact-clean" aria-labelledby="impact-title">
        <div className="mx-auto max-w-6xl px-4">
          <div className="impact-head">
            <h2 id="impact-title" className="impact-title">{copy.impactTitle}</h2>
            {copy.impactIntro ? <p className="impact-intro">{copy.impactIntro}</p> : null}
          </div>
          <dl className="impact-stats">
            {impactStats.map((stat) => (
              <div key={stat.id} className="impact-stat">
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
        )
        if (section.id === 'portfolio') return (
      <section key="portfolio" className="home-portfolio bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-accent-ink">Programs</p>
          <SectionHeading title={copy.portfolioTitle} subtitle={copy.portfolioSubtitle} />
          <div className="portfolio-grid">
            {(programs || []).map((area, i) => (
              <article key={area.id} className="portfolio-card group">
                <Link to={`/programs/${area.slug}`} aria-hidden="true" className="portfolio-card-media" tabIndex={-1}>
                  <img src={programImage(area.slug, i, area.imageUrl)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                </Link>
                <div className="flex flex-col justify-center p-6 md:p-8">
                  <h3 className="font-display text-2xl text-teal-deep group-hover:text-accent-ink md:text-3xl">{area.title}</h3>
                  {area.summary ? <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">{area.summary}</p> : null}
                  <Link to={`/programs/${area.slug}`} className="mt-5 inline-block text-xs font-bold uppercase tracking-[0.18em] text-accent-ink">Learn more<span className="sr-only"> about {area.title}</span></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
        )
        if (section.id === 'map') return (
          <WhereWeServeSection
            key="map"
            locations={locations ?? []}
            activeCountry={activeCountry}
            onSelect={setActiveCountry}
            title={copy.mapTitle}
            subtitle={copy.mapSubtitle}
          />
        )
        if (section.id === 'stories') return (
      <section key="stories" className="home-stories bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center font-display text-3xl text-teal-deep md:text-5xl">{copy.storiesTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink-muted">{copy.storiesSubtitle}</p>
          <div className="mt-8 mb-12 flex flex-wrap justify-center gap-4">
            <ButtonLink to="/resources/stories?type=video" className="rounded-sm uppercase tracking-[0.2em]">{copy.watchStoriesCta}</ButtonLink>
            <ButtonLink to="/resources/stories?type=written" variant="outline" className="rounded-sm uppercase tracking-[0.2em]">{copy.readStoriesCta}</ButtonLink>
          </div>
          {homepageTestimonials(testimonials ?? []).length ? (
            <>
              <TestimonialThumbnails
                items={homepageTestimonials(testimonials ?? [])}
                // With the full testimonials on the homepage, Read more scrolls down to them.
                hrefFor={testimonialsOnHome ? item => `/#${testimonialAnchor(item)}` : undefined}
              />
              <p className="mt-6 text-center"><Link to="/resources/testimonials" className="text-sm font-bold uppercase tracking-[0.16em] text-accent-ink hover:text-teal-deep">{copy.allTestimonialsLabel || 'All testimonials'} →</Link></p>
            </>
          ) : <StoryCarousel stories={featuredStories} />}
        </div>
      </section>
        )
        if (section.id === 'testimonials') return writtenTestimonials.length ? (
      <section key="testimonials" id="testimonials" className="home-testimonials scroll-mt-28 bg-mist-gradient py-14 md:py-20" aria-labelledby="home-testimonials-title">
        <div className="mx-auto max-w-5xl px-4">
          {copy.testimonialsEyebrow ? <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-accent-ink">{copy.testimonialsEyebrow}</p> : null}
          <h2 id="home-testimonials-title" className="mx-auto mt-4 max-w-3xl text-center font-display text-3xl text-teal-deep md:text-5xl">{copy.testimonialsTitle}</h2>
          <div className="mt-10">
            <TestimonialList items={writtenTestimonials} headingLevel="h3" />
          </div>
        </div>
      </section>
        ) : null
        if (section.id === 'events') return <UpcomingEvents key="events" />
        if (section.id === 'newsletter') return (
      <section key="newsletter" className="home-newsletter bg-white py-20">
        <div className="mx-auto max-w-xl px-4">
          <SectionHeading title={copy.newsletterTitle} subtitle={copy.newsletterDescription} />
          <div className="border border-mist-dark bg-white p-6"><NewsletterForm /></div>
        </div>
      </section>
        )
        if (section.id === 'donate') return (
      <section key="donate" className="home-donate border-y border-mist-dark bg-white py-14 text-ink md:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          {siteImages.give ? (
            <MediaPreview src={copy.closingImageUrl || siteImages.give} alt="" className="mb-8 h-52 w-full rounded-xl object-cover" />
          ) : null}
          <h2 className="font-display text-4xl uppercase tracking-wide text-teal-deep md:text-5xl">{copy.closingTitle}</h2>
          <p className="mt-5 text-lg text-ink-muted">{copy.closingBody}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4"><ButtonLink to={copy.closingPrimaryHref || '/get-involved'} size="lg">{copy.closingPrimaryLabel}</ButtonLink><ButtonLink to={copy.closingSecondaryHref || '/donate'} variant="outline" size="lg">{copy.closingSecondaryLabel}</ButtonLink></div>
        </div>
      </section>
        )
        if (section.id === 'faith') return (
      <section key="faith" className="home-faith border-t border-mist-dark bg-white py-20 text-ink">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-xs font-bold uppercase tracking-[0.32em] text-accent-ink">{copy.faithTitle}</h2>
          <p className="mt-8 font-display text-xl leading-relaxed text-ink-muted md:text-2xl">{copy.faithStatement}</p>
          <Link to="/about/beliefs" className="mt-8 inline-block text-xs font-bold uppercase tracking-[0.22em] text-accent-ink hover:text-teal-deep">
            Read our beliefs
          </Link>
        </div>
      </section>
        )
        return null
      }).map((content, index) => {
        if (!content) return null
        const section = orderedSections[index]
        const effect = 'animation' in section ? section.animation : 'none'
        if (reduced || !effect || effect === 'none' || effect === 'editorial') return <div key={section.id}>{content}</div>
        return (
          <motion.div key={section.id}
            initial={{ opacity: 0, y: effect === 'rise' ? 28 : 0, scale: effect === 'zoom' ? 0.96 : 1 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {content}
          </motion.div>
        )
      })}
    </div>
  )
}
