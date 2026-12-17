import { PhotoHero } from '@/components/layout/PhotoHero'
import { useQuery } from '@tanstack/react-query'
import { getGlobalSettings } from '@/api/globalSettings'
import { SEO } from '@/components/ui/SEO'
import { Card } from '@/components/ui/Card'
import { ContactForm } from '@/components/forms/ContactForm'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { footerSocialLinks, socialIcons } from '@/components/layout/Footer'

export function ContactPage() {
  const { data: settings } = useQuery({ queryKey: ['globalSettings'], queryFn: getGlobalSettings })
  const { copy, footer } = useSiteConfig()
  const page = copy.contact
  // The newsletter card's title and intro are edited with the Get Involved page copy.
  const news = copy.getInvolved
  const email = page.email || settings?.contactEmail
  const phone = page.phone || settings?.contactPhone
  const office = page.office || settings?.address
  const configuredSocial = footerSocialLinks(footer)
  const socialLinks = configuredSocial.length ? configuredSocial : settings?.socialLinks || []

  return (
    <>
      <SEO title={page.heroTitle} description={page.heroSubtitle} path="/contact" />
      <PhotoHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      {/* Contact page layout (17 Dec 2026): contact details across the top, the message form beside
          the newsletter, then the office map. */}
      <div className="about-body contact-body mx-auto max-w-6xl">
        <h2 className="sr-only">{page.infoTitle}</h2>
        <ul className="contact-tiles">
          {email ? (
            <li className="contact-tile">
              <span className="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></span>
              <span className="contact-info-label">Email us</span>
              <a href={`mailto:${email}`} className="contact-tile-value">{email}</a>
            </li>
          ) : null}
          {phone ? (
            <li className="contact-tile">
              <span className="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg></span>
              <span className="contact-info-label">Call us</span>
              <a href={`tel:${phone}`} className="contact-tile-value">{phone}</a>
            </li>
          ) : null}
          {office ? (
            <li className="contact-tile">
              <span className="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg></span>
              <span className="contact-info-label">Office</span>
              <address className="contact-tile-value">{office}</address>
            </li>
          ) : null}
          {socialLinks.length ? (
            <li className="contact-tile">
              <span className="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg></span>
              <span className="contact-info-label">{page.socialTitle}</span>
              <span className="contact-tile-social">
                {socialLinks.map((link) => (
                  <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label} title={link.label} className={`gi-social-${link.platform}`}>
                    {socialIcons[link.platform]}
                  </a>
                ))}
              </span>
            </li>
          ) : null}
        </ul>

        <div className="contact-main">
          <Card className="gi-form-card contact-form-card">
            <h2 className="font-display text-2xl text-teal-deep">{page.formTitle}</h2>
            <p className="mt-2 text-ink-muted">We usually reply within two working days.</p>
            <div className="mt-6">
              <ContactForm submitLabel={page.submitLabel} />
            </div>
          </Card>
          <Card className="gi-news-card contact-news-card">
            <h2 className="font-display text-2xl">{news.newsletterTitle}</h2>
            <p className="mt-2">{news.newsletterIntro}</p>
            <div className="mt-6">
              <NewsletterForm />
            </div>
          </Card>
        </div>

        {office ? (
          <div className="contact-map">
            <iframe
              title={`Map: ${office}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(office)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {page.mapNote ? <p className="contact-map-note">{page.mapNote}</p> : null}
          </div>
        ) : null}
      </div>
    </>
  )
}
