import { AboutHero } from '@/components/layout/AboutHero'
import { SEO } from '@/components/ui/SEO'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { defaultSiteCopy } from '@/data/siteCopy'

function scripturePills(value: string) {
  return value.split(/[·,;]+/).map((item) => item.trim()).filter(Boolean)
}

export function AboutPage() {
  const { copy } = useSiteConfig()
  const defaults = defaultSiteCopy.about
  const page = copy.about
  const heroTitle = page.heroTitle?.trim() || defaults.heroTitle
  const heroSubtitle = (page.heroSubtitle ?? defaults.heroSubtitle)?.trim()
  const visionTitle = page.visionTitle?.trim() || defaults.visionTitle
  const visionBody = page.visionBody?.trim() || defaults.visionBody
  const missionTitle = page.missionTitle?.trim() || defaults.missionTitle
  const missionBody = page.missionBody?.trim() || defaults.missionBody
  const refs = scripturePills(page.scripture?.trim() || defaults.scripture)

  return (
    <>
      <SEO title={heroTitle} description={visionBody} path="/about" />
      <AboutHero title={heroTitle} subtitle={heroSubtitle} imageUrl={page.imageUrl || defaults.imageUrl} />
      {/* Vision and Mission as two large cards (review, 16 Dec 2026). */}
      <div className="about-body about-purpose about-vm mx-auto max-w-6xl px-4 py-16">
        <section className="about-vm-card about-vm-vision" aria-labelledby="vision-title">
          <span className="about-vm-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
          </span>
          <h2 id="vision-title" className="font-display">{visionTitle}</h2>
          <p>{visionBody}</p>
        </section>
        <section className="about-vm-card about-vm-mission" aria-labelledby="mission-title">
          <span className="about-vm-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></svg>
          </span>
          <h2 id="mission-title" className="font-display">{missionTitle}</h2>
          <p>{missionBody}</p>
          {refs.length ? (
            <div className="about-vm-refs">
              {refs.map((ref) => <span key={ref}>{ref}</span>)}
            </div>
          ) : null}
        </section>
      </div>
    </>
  )
}
