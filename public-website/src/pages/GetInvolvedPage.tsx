import { PhotoHero } from '@/components/layout/PhotoHero'
import { SEO } from '@/components/ui/SEO'
import { Card } from '@/components/ui/Card'
import { GetInvolvedForm } from '@/components/forms/GetInvolvedForm'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { footerSocialLinks, socialIcons } from '@/components/layout/Footer'
import type { CSSProperties } from 'react'

// “Join the movement” is the Get Involved form title (Site pages → Get Involved).
// It is not a navbar label. Form posts land in admin Inbox → Messages.

export function GetInvolvedPage() {
  const { copy, footer } = useSiteConfig()
  const page = copy.getInvolved
  // Social links and address come from the admin (Site setup → Footer; Website copy → Contact).
  const social = footerSocialLinks(footer)
  const address = copy.contact?.office

  return (
    <>
      <SEO title={page.heroTitle} description={page.heroSubtitle} path="/get-involved" />
      <PhotoHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="about-body gi-page mx-auto max-w-6xl">
        <div className="gi-pathways mb-16 grid gap-6 md:grid-cols-2">
          {page.pathways.map((p, i) => (
            <Card key={p.title} as="article" className="gi-pathway" style={{ '--tone': ['#1f6f9c', '#c07a2c', '#3c7a58', '#7a4c9c'][i % 4] } as CSSProperties}>
              <h2 className="font-display text-2xl text-teal-deep">{p.title}</h2>
              <p className="mt-3 text-ink-muted">{p.body}</p>
            </Card>
          ))}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="gi-form-card">
          <h2 id="form" className="font-display text-2xl text-teal-deep">{page.formTitle}</h2>
          <p className="mt-2 text-ink-muted">{page.formIntro}</p>
          <div className="mt-8">
            <GetInvolvedForm submitLabel={page.submitLabel} />
          </div>
        </Card>
        <div className="grid gap-6">
        <Card className="gi-news-card">
          <h2 className="font-display text-2xl text-teal-deep">{page.newsletterTitle}</h2>
          <p className="mt-2 text-ink-muted">{page.newsletterIntro}</p>
          <div className="mt-6 max-w-md">
            <NewsletterForm />
          </div>
        </Card>
        {social.length || address ? (
          <Card className="gi-connect-card">
            <h2 className="font-display text-2xl text-teal-deep">Connect with us</h2>
            {social.length ? (
              <ul className="gi-connect-social">
                {social.map(link => (
                  <li key={link.platform}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className={`gi-social gi-social-${link.platform}`}>
                      {socialIcons[link.platform]}<span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {address ? (
              <address className="gi-connect-address">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                <span>{address}</span>
              </address>
            ) : null}
          </Card>
        ) : null}
        </div>
        </div>
      </div>
    </>
  )
}
