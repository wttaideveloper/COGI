import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { getHomepage } from '@/api/homepage'
import { getPrograms } from '@/api/programs'
import { getTestimonials, homepageTestimonials, testimonialAnchor } from '@/api/testimonials'
import { getLocations } from '@/api/locations'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { HeroRotator, type HeroTransition } from '@/components/home/HeroRotator'
import { HeroBackground } from '@/components/home/HeroBackground'
import { TestimonialPortrait } from '@/components/home/TestimonialThumbnails'
import { UpcomingEvents } from '@/components/home/UpcomingEvents'
import { WhereWeServeSection } from '@/components/home/WhereWeServeSection'
import { MediaPreview } from '@/components/ui/MediaPreview'
import { Skeleton } from '@/components/ui/Card'
import { siteImages } from '@/data/siteCopy'
import { programImage } from '@/lib/programImages'
import type { SectionAnimation } from '../../../shared/sectionAnimation'
import '@/styles/home-design.css'
import { CountUp, FALLBACK_CLIPS, IMPACT_ICONS, followPointer, isVideoFile, plainText } from '@/components/home/designShared'
import { ClipReveal, HeroScene, LoadIn, Parallax, Rise, ScrollProgress, WordReveal } from '@/components/home/designMotion'

const methodImages = [siteImages.enable, siteImages.train, siteImages.support, siteImages.missionField]

/** Section entrance, driven by the animation chosen for that section in the CMS. */
function Reveal({ effect, reduced, children }: { effect?: SectionAnimation; reduced: boolean; children: ReactNode }) {
  if (reduced || !effect || effect === 'none') return <>{children}</>
  const from = effect === 'zoom' ? { opacity: 0, scale: 0.95 } : effect === 'fade' ? { opacity: 0 } : { opacity: 0, y: 36 }
  return (
    <motion.div initial={from} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

export function HomeDesignPage() {
  const reduced = useReducedMotion()
  const site = useSiteConfig()
  const { data: homepage, isLoading } = useQuery({ queryKey: ['homepage'], queryFn: getHomepage })
  const { data: programs } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })
  const { data: testimonials } = useQuery({ queryKey: ['testimonials'], queryFn: getTestimonials })
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: getLocations })
  const [activeCountry, setActiveCountry] = useState<string | null>(null)

  if (isLoading || !homepage) {
    return <div className="mx-auto max-w-7xl space-y-8 px-4 py-32"><Skeleton className="h-96 w-full" /><Skeleton className="h-48 w-full" /></div>
  }

  const home = site.homepage
  const copy = site.copy.homepage
  const effectOf = (id: string) => home.sections?.find(section => section.id === id)?.animation
  const headline = home.heroHeadline || homepage.hero.headline
  const ctaLabel = home.primaryCtaLabel || homepage.hero.primaryCta.label
  const ctaHref = home.primaryCtaHref || homepage.hero.primaryCta.href
  const mainVideo = home.heroVideoUrl || ''
  const rotation = [mainVideo, ...(home.heroVideos || [])].map(url => url.trim()).filter(Boolean)
  const fileClips = rotation.filter(isVideoFile)
  const clips = fileClips.length > 1 ? fileClips : [...new Set([...fileClips, ...FALLBACK_CLIPS])]
  const poster = home.heroImageUrl || home.heroSlides?.[0]?.imageUrl || siteImages.heroCrowd
  const onlyEmbed = rotation.length > 0 && fileClips.length === 0
  const missionTitle = home.missionTitle || homepage.mission.title
  const missionStatement = home.missionStatement || homepage.mission.statement
  const scriptures = (home.missionScripture || homepage.mission.scripture || '').split(/[·,;]+/).map(item => item.trim()).filter(Boolean)
  const stats = home.impactStats?.length ? home.impactStats : homepage.impactStats
  const methods = copy.methods || homepage.methods
  const featured = homepageTestimonials(testimonials ?? [])
  const countries = [...new Set((locations ?? []).map(item => item.country).filter(Boolean))]
  const voices = (featured.length ? featured : (testimonials ?? []).filter(item => item.mediaType !== 'video')).slice(0, 6)

  return (
    <div className="hd" onPointerMove={followPointer}>
      <Helmet>
        <title>Homepage design preview | COGI</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <ScrollProgress reduced={reduced} />

      {/* 1 · Hero: rotating videos, text straight on the footage. */}
      <HeroScene
        reduced={reduced}
        media={onlyEmbed ? (
          <HeroBackground mode="video" videoUrl={mainVideo} poster={poster} slides={[]} reduced={reduced} />
        ) : (
          <HeroRotator sources={clips} poster={poster} transition={(home.heroTransition || 'fade') as HeroTransition} clipSeconds={home.heroVideoDuration ?? 10} reduced={reduced} />
        )}
        after={<a href="#hd-mission" className="hd-scroll-cue" aria-label="Scroll to our mission"><span /></a>}
      >
        <LoadIn reduced={reduced}><p className="hd-kicker">Companions of Grace International</p></LoadIn>
        <WordReveal as="h1" text={headline} reduced={reduced} delay={0.25} onLoad />
        <LoadIn reduced={reduced} delay={0.9} className="hd-hero-actions">
          <Link to={ctaHref} className="hd-btn hd-btn-primary">{ctaLabel}</Link>
          {copy.secondaryCtaLabel ? <Link to={copy.secondaryCtaHref || '/programs'} className="hd-btn hd-btn-glass">{copy.secondaryCtaLabel}</Link> : null}
        </LoadIn>
      </HeroScene>

      {/* Countries we serve, drifting under the hero. */}
      {countries.length ? (
        <div className="hd-ticker" aria-label={`Serving in ${countries.join(', ')}`}>
          <p className="hd-ticker-label">Serving in</p>
          <div className="hd-ticker-viewport">
            <ul className="hd-ticker-track" style={{ ['--ticker-seconds' as string]: `${Math.max(24, countries.length * 4)}s` }}>
              {[0, 1].map(copyIndex => countries.map(country => (
                <li key={`${copyIndex}-${country}`} aria-hidden={copyIndex === 1 || undefined}>{country}</li>
              )))}
            </ul>
          </div>
        </div>
      ) : null}

      {/* 2 · Our mission: its own section, photograph beside the statement. */}
      <section id="hd-mission" className="hd-mission" aria-labelledby="hd-mission-title">
          <div className="hd-wrap hd-mission-grid">
            <ClipReveal className="hd-mission-photo" reduced={reduced}>
              <Parallax className="hd-mission-parallax" distance={50} reduced={reduced}>
                <img src={copy.missionImageUrl || siteImages.historicGathering} alt="" loading="lazy" />
              </Parallax>
              {scriptures.length ? <ul className="hd-mission-refs">{scriptures.map(ref => <li key={ref}>{ref}</li>)}</ul> : null}
            </ClipReveal>
            <Rise className="hd-mission-card" from="right" index={2} reduced={reduced}>
              <span className="hd-mission-mark" aria-hidden="true">“</span>
              <h2 id="hd-mission-title">{missionTitle}</h2>
              <p className="hd-mission-statement">{missionStatement}</p>
              <Link to="/about" className="hd-arrow-link">Vision &amp; mission <span aria-hidden="true">→</span></Link>
            </Rise>
          </div>
        </section>

      {/* 3 · Introduction film beside its title. */}
      <Reveal effect={effectOf('video')} reduced={reduced}>
        <section className="hd-section hd-film">
          <div className="hd-wrap hd-film-grid">
            <div className="hd-film-copy">
              <p className="hd-eyebrow">Introduction film</p>
              <WordReveal text={copy.videoTitle} reduced={reduced} />
              {copy.videoDescription ? <p>{copy.videoDescription}</p> : null}
            </div>
            <Rise className="hd-film-frame" from="right" reduced={reduced}>
              {copy.videoUrl ? (
                <MediaPreview video src={copy.videoUrl} poster={copy.videoImageUrl || siteImages.videoThumb} alt={copy.videoTitle} className="aspect-video w-full" />
              ) : (
                <div className="hd-film-placeholder">
                  <img src={copy.videoImageUrl || siteImages.videoThumb} alt="" loading="lazy" />
                  <span className="hd-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg></span>
                  <p>{copy.videoPlaceholderTitle || 'Our story, coming soon'}</p>
                </div>
              )}
            </Rise>
          </div>
        </section>
      </Reveal>

      {/* 4 · What we do. */}
      <section className="hd-section hd-programs">
          <div className="hd-wrap">
            <div className="hd-head hd-head-split">
              <div>
                <p className="hd-eyebrow">Programs</p>
                <WordReveal text={copy.portfolioTitle} reduced={reduced} />
              </div>
              <Link to="/programs" className="hd-btn hd-btn-outline">All programs</Link>
            </div>
            <ul className="hd-program-grid hd-bento">
              {(programs || []).map((area, i) => (
                <Rise as="li" key={area.id} index={i} reduced={reduced}>
                  <Link to={`/programs/${area.slug}`} className="hd-program" data-spot>
                    <img src={programImage(area.slug, i, area.imageUrl)} alt="" loading="lazy" />
                    <span className="hd-program-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="hd-program-body">
                      <span className="hd-program-title">{area.title}</span>
                      {area.summary ? <span className="hd-program-summary">{area.summary}</span> : null}
                      <span className="hd-program-more">Learn more <span aria-hidden="true">→</span></span>
                    </span>
                  </Link>
                </Rise>
              ))}
            </ul>
          </div>
        </section>

      {/* 5 · Methods: image tiles, titles only. */}
      <section className="hd-section hd-methods">
          <div className="hd-wrap">
            <div className="hd-head hd-head-left">
              <WordReveal text={copy.methodsSubtitle} reduced={reduced} />
            </div>
            <ol className="hd-method-grid">
              {methods.map((method, i) => (
                <Rise as="li" key={method.id} index={i} className="hd-method" reduced={reduced}>
                  <img src={method.imageUrl ?? methodImages[i] ?? siteImages.missionField} alt="" loading="lazy" />
                  <span className="hd-method-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{method.title}</h3>
                </Rise>
              ))}
            </ol>
          </div>
        </section>

      {/* 6 · Impact. */}
      <section className="hd-impact" aria-labelledby="hd-impact-title">
          <div className="hd-impact-glow" aria-hidden="true" />
          <div className="hd-impact-glow hd-impact-glow-2" aria-hidden="true" />
          <div className="hd-wrap hd-impact-inner">
            <div className="hd-impact-copy">
              <p className="hd-eyebrow hd-eyebrow-light">Across the nations</p>
              <WordReveal id="hd-impact-title" text={copy.impactTitle} reduced={reduced} />
              {copy.impactIntro ? <p>{copy.impactIntro}</p> : null}
            </div>
            <dl className="hd-stats" data-count={stats.length}>
              {stats.map((stat, i) => (
                <Rise key={stat.id} index={i} className="hd-stat" reduced={reduced}>
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IMPACT_ICONS[i % IMPACT_ICONS.length]}</svg>
                  <dd><CountUp value={stat.value} reduced={reduced} /></dd>
                  <dt>{stat.label}</dt>
                </Rise>
              ))}
            </dl>
          </div>
        </section>

      {/* 7 · Testimonials: cards grow on hover. */}
      {voices.length ? (
          <section className="hd-section hd-voices">
            <div className="hd-wrap">
              <div className="hd-head hd-head-split">
                <div>
                  <p className="hd-eyebrow">{copy.testimonialsEyebrow || 'Testimonials'}</p>
                  <WordReveal text={copy.testimonialsTitle || 'In their own words'} reduced={reduced} />
                </div>
                <Link to="/resources/testimonials" className="hd-btn hd-btn-outline">{copy.allTestimonialsLabel || 'All testimonials'}</Link>
              </div>
              <ul className="hd-voice-grid hd-voice-featured" data-count={voices.length} style={{ ['--rest' as string]: Math.max(1, voices.length - 1) }}>
                {voices.map((item, i) => (
                  <Rise as="li" key={item.id} index={i} reduced={reduced}>
                    <Link to={`/resources/testimonials#${testimonialAnchor(item)}`} className="hd-voice" data-spot>
                      <span className="hd-voice-mark" aria-hidden="true">“</span>
                      {plainText(item.caption) ? <span className="hd-voice-title">{plainText(item.caption)}</span> : null}
                      <span className="hd-voice-quote">{plainText(item.quote)}</span>
                      <span className="hd-voice-person">
                        <TestimonialPortrait testimonial={item} className="hd-voice-photo" />
                        <span>
                          <span className="hd-voice-name">{item.author}</span>
                          {item.country || item.role ? <span className="hd-voice-meta">{[item.role, item.country].filter(Boolean).join(' · ')}</span> : null}
                        </span>
                      </span>
                    </Link>
                  </Rise>
                ))}
              </ul>
            </div>
          </section>
      ) : null}

      {/* 8 · Events. */}
      <Reveal effect={effectOf('events')} reduced={reduced}>
        <div className="hd-events"><UpcomingEvents /></div>
      </Reveal>

      {/* 9 · Calling / give. */}
      <section className="hd-section">
          <div className="hd-wrap">
            <div className="hd-give">
              <ClipReveal className="hd-give-photo" reduced={reduced}>
                <Parallax className="hd-give-parallax" distance={40} reduced={reduced}>
                  <img src={copy.closingImageUrl || siteImages.give} alt="" loading="lazy" />
                </Parallax>
              </ClipReveal>
              <Rise className="hd-give-copy" from="left" index={2} reduced={reduced}>
                <WordReveal text={copy.closingTitle || ''} reduced={reduced} />
                <p>{copy.closingBody}</p>
                <div className="hd-hero-actions">
                  <Link to={copy.closingPrimaryHref || '/get-involved'} className="hd-btn hd-btn-white">{copy.closingPrimaryLabel}</Link>
                  <Link to={copy.closingSecondaryHref || '/donate'} className="hd-btn hd-btn-primary">{copy.closingSecondaryLabel}</Link>
                </div>
              </Rise>
            </div>
          </div>
        </section>

      {/* 10 · Where we serve. */}
      <Reveal effect={effectOf('map')} reduced={reduced}>
        <div className="hd-map">
          <WhereWeServeSection locations={locations ?? []} activeCountry={activeCountry} onSelect={setActiveCountry} title={copy.mapTitle} subtitle={copy.mapSubtitle} />
        </div>
      </Reveal>
    </div>
  )
}
