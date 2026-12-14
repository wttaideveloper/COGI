import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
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
import { ClipReveal, HeroScene, LoadIn, Parallax, Rise, WordReveal } from '@/components/home/designMotion'
import { CountUp, isVideoFile, plainText } from '@/components/home/designShared'
import '@/styles/home-design.css'
import '@/styles/home-design-2.css'

/**
 * Homepage design option 2 (/home-design-2): teal & sand palette — deep teal, warm sand, soft gold and sage —
 * using the same CMS content as the live homepage. The only motion is a gentle fade-up as sections appear.
 */
const CARD_TONES = ['teal', 'sage', 'gold', 'sand'] as const
const ACCENTS = ['var(--hv-primary)', 'var(--hv-teal)', 'var(--hv-gold)', '#9fd3c7'] as const
const STAT_TONES = ['#f2c879', '#f6d595', '#b9dccf', '#9fd3c7'] as const
/**
 * Default rotation: the globe (our global reach), then community care, village care, training and ward care.
 * Care and training clips are free-licence Pexels footage (videos 35923202, 19665416, 3981832, 34596475).
 */
const HERO_CLIPS = [
  '/videos/orbital-globe.webm',
  '/videos/community-health-workers.mp4',
  '/videos/village-care.mp4',
  '/videos/cpr-training.mp4',
  '/videos/ward-care.mp4',
]
const methodImages = [siteImages.enable, siteImages.train, siteImages.support, siteImages.missionField]

export function HomeDesign2Page() {
  const reduced = useReducedMotion()
  const site = useSiteConfig()
  const { data: homepage, isLoading } = useQuery({ queryKey: ['homepage'], queryFn: getHomepage })
  const { data: programs } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })
  const { data: testimonials } = useQuery({ queryKey: ['testimonials'], queryFn: getTestimonials })
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: getLocations })
  const [activeCountry, setActiveCountry] = useState<string | null>(null)
  const rail = useRef<HTMLUListElement>(null)

  if (isLoading || !homepage) {
    return <div className="mx-auto max-w-7xl space-y-8 px-4 py-32"><Skeleton className="h-96 w-full" /><Skeleton className="h-48 w-full" /></div>
  }

  const home = site.homepage
  const copy = site.copy.homepage
  const headline = home.heroHeadline || homepage.hero.headline
  const ctaLabel = home.primaryCtaLabel || homepage.hero.primaryCta.label
  const ctaHref = home.primaryCtaHref || homepage.hero.primaryCta.href
  const mainVideo = home.heroVideoUrl || ''
  const rotation = [mainVideo, ...(home.heroVideos || [])].map(url => url.trim()).filter(Boolean)
  const fileClips = rotation.filter(isVideoFile)
  // Several CMS clips play in turn; otherwise the default rotation above.
  const clips = fileClips.length > 1 ? fileClips : HERO_CLIPS
  // A different effect on every change, unless the CMS picks one other than the plain fade.
  const heroTransition: HeroTransition = home.heroTransition && home.heroTransition !== 'fade' ? home.heroTransition : 'mix'
  const poster = home.heroImageUrl || home.heroSlides?.[0]?.imageUrl || siteImages.heroCrowd
  const onlyEmbed = rotation.length > 0 && fileClips.length === 0
  const missionTitle = home.missionTitle || homepage.mission.title
  const missionStatement = home.missionStatement || homepage.mission.statement
  const scriptures = (home.missionScripture || homepage.mission.scripture || '').split(/[·,;]+/).map(item => item.trim()).filter(Boolean)
  const stats = home.impactStats?.length ? home.impactStats : homepage.impactStats
  const methods = copy.methods || homepage.methods
  const featured = homepageTestimonials(testimonials ?? [])
  const voices = (featured.length ? featured : (testimonials ?? []).filter(item => item.mediaType !== 'video')).slice(0, 8)
  const countries = [...new Set((locations ?? []).map(item => item.country).filter(Boolean))]
  const scrollRail = (direction: number) => {
    const node = rail.current
    if (!node) return
    const card = node.querySelector('li')
    node.scrollBy({ left: direction * ((card?.clientWidth ?? 320) + 24), behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div className="hv">
      <Helmet>
        <title>Homepage design 2 preview | COGI</title>
        <meta name="robots" content="noindex, nofollow" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" />
      </Helmet>

      {/* 1 · Hero: full-screen rotating video. */}
      <div className="hv-hero">
        <HeroScene
          reduced={reduced}
          media={onlyEmbed ? (
            <HeroBackground mode="video" videoUrl={mainVideo} poster={poster} slides={[]} reduced={reduced} />
          ) : (
            <HeroRotator sources={clips} poster={poster} transition={heroTransition} clipSeconds={home.heroVideoDuration || 8} reduced={reduced} />
          )}
        >
          <LoadIn reduced={reduced}><p className="hv-chip">Companions of Grace International</p></LoadIn>
          <WordReveal as="h1" text={headline} reduced={reduced} delay={0.2} onLoad />
          <LoadIn reduced={reduced} delay={0.8} className="hv-actions hv-hero-actions">
            <Link to={ctaHref} className="hv-btn hv-btn-primary">{ctaLabel}</Link>
            {copy.secondaryCtaLabel ? <Link to={copy.secondaryCtaHref || '/programs'} className="hv-btn hv-btn-glass">{copy.secondaryCtaLabel}</Link> : null}
          </LoadIn>
        </HeroScene>
      </div>

      {/* Countries we serve. */}
      {countries.length ? (
        <div className="hv-ticker" aria-label={`Serving in ${countries.join(', ')}`}>
          <ul className="hv-ticker-track" style={{ ['--ticker-seconds' as string]: `${Math.max(30, countries.length * 4)}s` }}>
            {[0, 1].map(copyIndex => countries.map(country => (
              <li key={`${copyIndex}-${country}`} aria-hidden={copyIndex === 1 || undefined}>{country}</li>
            )))}
          </ul>
        </div>
      ) : null}

      {/* 2 · Our mission. */}
      <section className="hv-section hv-band-mist" aria-labelledby="hv-mission-title">
        <div className="hv-wrap hv-mission">
          <Rise className="hv-mission-card" from="left" reduced={reduced}>
            <h2 id="hv-mission-title" className="hv-label hv-label-light">{missionTitle}</h2>
            <p className="hv-mission-statement">{missionStatement}</p>
            {scriptures.length ? <ul className="hv-tags">{scriptures.map(ref => <li key={ref}>{ref}</li>)}</ul> : null}
            <Link to="/about" className="hv-link-light">Vision &amp; mission <span aria-hidden="true">→</span></Link>
          </Rise>
          <ClipReveal className="hv-mission-photo" reduced={reduced}>
            <Parallax className="hv-fill" distance={30} reduced={reduced}>
              <img src={copy.missionImageUrl || siteImages.historicGathering} alt="" loading="lazy" />
            </Parallax>
          </ClipReveal>
        </div>
      </section>

      {/* 3 · Introduction film. */}
      <section className="hv-section hv-band-dark">
        <div className="hv-wrap hv-film">
          <Rise reduced={reduced}>
            <p className="hv-label">Introduction film</p>
            <WordReveal text={copy.videoTitle} reduced={reduced} className="hv-title" />
            {copy.videoDescription ? <p className="hv-lead">{copy.videoDescription}</p> : null}
          </Rise>
          <ClipReveal className="hv-film-frame" reduced={reduced}>
            {copy.videoUrl ? (
              <MediaPreview video src={copy.videoUrl} poster={copy.videoImageUrl || siteImages.videoThumb} alt={copy.videoTitle} className="aspect-video w-full" />
            ) : (
              <div className="hv-film-placeholder">
                <img src={copy.videoImageUrl || siteImages.videoThumb} alt="" loading="lazy" />
                <span className="hv-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg></span>
                <p>{copy.videoPlaceholderTitle || 'Our story, coming soon'}</p>
              </div>
            )}
          </ClipReveal>
        </div>
      </section>

      {/* 4 · What we do. */}
      <section className="hv-section hv-band-lavender">
        <div className="hv-wrap">
          <Rise className="hv-head" reduced={reduced}>
            <div>
              <p className="hv-label">Programs</p>
              <WordReveal text={copy.portfolioTitle} reduced={reduced} className="hv-title" />
            </div>
            <Link to="/programs" className="hv-btn hv-btn-outline">All programs</Link>
          </Rise>
          <ul className="hv-cards">
            {(programs || []).map((area, i) => (
              <Rise as="li" key={area.id} index={i} from={i === 0 ? 'left' : 'right'} reduced={reduced}>
                <Link to={`/programs/${area.slug}`} className={`hv-program hv-tone-${CARD_TONES[i % CARD_TONES.length]}`}>
                  <span className="hv-program-media"><img src={programImage(area.slug, i, area.imageUrl)} alt="" loading="lazy" /></span>
                  <span className="hv-program-body">
                    <span className="hv-program-title">{area.title}</span>
                    {area.summary ? <span className="hv-program-summary">{area.summary}</span> : null}
                    <span className="hv-program-more">Learn more <span aria-hidden="true">→</span></span>
                  </span>
                </Link>
              </Rise>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 · Methods: titles only. */}
      <section className="hv-section hv-band-sunset">
        <div className="hv-wrap">
          <WordReveal text={copy.methodsSubtitle} reduced={reduced} className="hv-title hv-center" />
          <ol className="hv-methods">
            {methods.map((method, i) => (
              <Rise as="li" key={method.id} index={i} className="hv-method" reduced={reduced} style={{ ['--accent' as string]: ACCENTS[i % ACCENTS.length] } as CSSProperties}>
                <img src={method.imageUrl ?? methodImages[i] ?? siteImages.missionField} alt="" loading="lazy" />
                <span className="hv-method-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{method.title}</h3>
              </Rise>
            ))}
          </ol>
        </div>
      </section>

      {/* 6 · Impact. */}
      <section className="hv-impact" aria-labelledby="hv-impact-title">
        <div className="hv-wrap">
          <Rise className="hv-head" reduced={reduced}>
            <div>
              <p className="hv-label hv-label-light">Across the nations</p>
              <WordReveal id="hv-impact-title" text={copy.impactTitle} reduced={reduced} className="hv-title" />
            </div>
            {copy.impactIntro ? <p className="hv-lead">{copy.impactIntro}</p> : null}
          </Rise>
          <dl className="hv-stats">
            {stats.map((stat, i) => (
              <Rise key={stat.id} index={i} className="hv-stat" reduced={reduced} style={{ ['--tone' as string]: STAT_TONES[i % STAT_TONES.length] } as CSSProperties}>
                <dd><CountUp value={stat.value} reduced={reduced} /></dd>
                <dt>{stat.label}</dt>
              </Rise>
            ))}
          </dl>
        </div>
      </section>

      {/* 7 · Testimonials: cards grow on hover. */}
      {voices.length ? (
        <section className="hv-section hv-band-mint">
          <div className="hv-wrap">
            <Rise className="hv-head" reduced={reduced}>
              <div>
                <p className="hv-label">{copy.testimonialsEyebrow || 'Testimonials'}</p>
                <WordReveal text={copy.testimonialsTitle || 'In their own words'} reduced={reduced} className="hv-title" />
              </div>
              <div className="hv-rail-nav">
                <button type="button" onClick={() => scrollRail(-1)} aria-label="Previous testimonials">←</button>
                <button type="button" onClick={() => scrollRail(1)} aria-label="Next testimonials">→</button>
              </div>
            </Rise>
          </div>
          <ul ref={rail} className="hv-voice-rail" tabIndex={0} aria-label="Testimonials">
            {voices.map((item, i) => (
              <Rise as="li" key={item.id} index={i} reduced={reduced}>
                <Link to={`/resources/testimonials#${testimonialAnchor(item)}`} className="hv-voice" style={{ ['--accent' as string]: ACCENTS[i % ACCENTS.length] } as CSSProperties}>
                  {plainText(item.caption) ? <span className="hv-voice-title">{plainText(item.caption)}</span> : null}
                  <span className="hv-voice-quote">{plainText(item.quote)}</span>
                  <span className="hv-voice-person">
                    <TestimonialPortrait testimonial={item} className="hv-voice-photo" />
                    <span>
                      <span className="hv-voice-name">{item.author}</span>
                      {item.country || item.role ? <span className="hv-voice-meta">{[item.role, item.country].filter(Boolean).join(' · ')}</span> : null}
                    </span>
                  </span>
                </Link>
              </Rise>
            ))}
          </ul>
          <p className="hv-center"><Link to="/resources/testimonials" className="hv-btn hv-btn-outline">{copy.allTestimonialsLabel || 'All testimonials'}</Link></p>
        </section>
      ) : null}

      {/* 8 · Events. */}
      <Rise className="hv-events" reduced={reduced}><UpcomingEvents /></Rise>

      {/* 9 · Your calling. */}
      <section className="hv-section hv-band-lavender">
        <div className="hv-wrap">
          <Rise className="hv-give" reduced={reduced}>
            <div className="hv-give-copy">
              <WordReveal text={copy.closingTitle || ''} reduced={reduced} className="hv-title" />
              <p>{copy.closingBody}</p>
              <div className="hv-actions">
                <Link to={copy.closingPrimaryHref || '/get-involved'} className="hv-btn hv-btn-white">{copy.closingPrimaryLabel}</Link>
                <Link to={copy.closingSecondaryHref || '/donate'} className="hv-btn hv-btn-gold">{copy.closingSecondaryLabel}</Link>
              </div>
            </div>
            <ClipReveal className="hv-give-photo" reduced={reduced}>
              <Parallax className="hv-fill" distance={24} reduced={reduced}>
                <img src={copy.closingImageUrl || siteImages.give} alt="" loading="lazy" />
              </Parallax>
            </ClipReveal>
          </Rise>
        </div>
      </section>

      {/* 10 · Where we serve. */}
      <Rise className="hv-map" reduced={reduced}>
        <WhereWeServeSection locations={locations ?? []} activeCountry={activeCountry} onSelect={setActiveCountry} title={copy.mapTitle} subtitle={copy.mapSubtitle} />
      </Rise>
    </div>
  )
}
