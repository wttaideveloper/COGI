import { PhotoHero } from '@/components/layout/PhotoHero'
import { useQuery } from '@tanstack/react-query'
import { getGlobalSettings } from '@/api/globalSettings'
import { SEO } from '@/components/ui/SEO'
import { Card } from '@/components/ui/Card'
import { ContactForm } from '@/components/forms/ContactForm'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { footerSocialLinks, socialIcons } from '@/components/layout/Footer'

export function ContactPage() {
  const { data: settings } = useQuery({ queryKey: ['globalSettings'], queryFn: getGlobalSettings })
  const { copy, footer } = useSiteConfig()
  const page = copy.contact
  const email = page.email || settings?.contactEmail
  const phone = page.phone || settings?.contactPhone
  const office = page.office || settings?.address
  const configuredSocial = footerSocialLinks(footer)
  const socialLinks = configuredSocial.length ? configuredSocial : settings?.socialLinks || []

  return (
    <>
      <SEO title={page.heroTitle} description={page.heroSubtitle} path="/contact" />
      <PhotoHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="about-body contact-body mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        <Card className="gi-form-card contact-form-card">
          <h2 className="font-display text-2xl text-teal-deep">{page.formTitle}</h2>
          <p className="mt-2 text-ink-muted">We usually reply within two working days.</p>
          <div className="mt-6">
            <ContactForm submitLabel={page.submitLabel} />
          </div>
        </Card>
        <div className="grid gap-6">
          <Card className="contact-info-card">
            <h2 className="font-display text-xl text-teal-deep">{page.infoTitle}</h2>
            <ul className="contact-info-list">
              {email ? (
                <li>
                  <span className="contact-info-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                  </span>
                  <span><span className="contact-info-label">Email</span><a href={`mailto:${email}`}>{email}</a></span>
                </li>
              ) : null}
              {phone ? (
                <li>
                  <span className="contact-info-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
                  </span>
                  <span><span className="contact-info-label">Phone</span><a href={`tel:${phone}`}>{phone}</a></span>
                </li>
              ) : null}
              {office ? (
                <li>
                  <span className="contact-info-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                  </span>
                  <span><span className="contact-info-label">Office</span><address>{office}</address></span>
                </li>
              ) : null}
            </ul>
          </Card>
          {socialLinks.length ? (
            <Card className="gi-connect-card">
              <h2 className="font-display text-xl text-teal-deep">{page.socialTitle}</h2>
              <ul className="gi-connect-social">
                {socialLinks.map((link) => (
                  <li key={link.platform}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className={`gi-social gi-social-${link.platform}`}>
                      {socialIcons[link.platform]}<span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
        {office ? (
          <div className="contact-map lg:col-span-2">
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
