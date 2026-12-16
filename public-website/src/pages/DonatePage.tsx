import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SEO } from '@/components/ui/SEO'
import { PageHero, Card } from '@/components/ui/Card'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { WhereWeServeSection } from '@/components/home/WhereWeServeSection'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { getLocations } from '@/api/locations'
import { GIVELIVELY_URL } from '@/lib/giving'
import { GIFT_JOURNEY, PRESET_AMOUNTS, SEND_A_FACULTY, SMALL_GIFTS, giftBreakdown, type GiftIdea } from '@/lib/donateIdeas'

const money = (n: number) => `$${n.toLocaleString('en-US')}`

function GiftIcon({ icon }: { icon: GiftIdea['icon'] }) {
  const paths: Record<GiftIdea['icon'], string> = {
    coffee: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zm12 1h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3m4-3v3',
    meal: 'M4 13h16a8 8 0 0 1-16 0zm-1 0h18M8 4c0 2 2 2 2 4M12 4c0 2 2 2 2 4',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    plane: 'M2 13l20-8-8 16-2.5-6.5L2 13zm9.5 1.5L22 5',
  }
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[icon]} />
    </svg>
  )
}

function GiveLink({ url, children, className = '' }: { url: string; children: React.ReactNode; className?: string }) {
  return <a href={url} target="_blank" rel="noopener noreferrer" className={`donate-give ${className}`}>{children}</a>
}

/** Giving calculator: pick or type an amount and see what it covers. */
function GivingCalculator({ url }: { url: string }) {
  const [amount, setAmount] = useState(100)
  const parts = giftBreakdown(amount)
  return (
    <div className="donate-calc">
      <div className="donate-calc-input">
        <p className="donate-calc-label" id="calc-label">Choose an amount</p>
        <div className="donate-calc-presets" role="group" aria-labelledby="calc-label">
          {PRESET_AMOUNTS.map((value) => (
            <button key={value} type="button" aria-pressed={amount === value} onClick={() => setAmount(value)}>{money(value)}</button>
          ))}
        </div>
        <label htmlFor="calc-amount" className="donate-calc-label mt-5 block">Or enter your own (US$)</label>
        <div className="donate-calc-field">
          <span aria-hidden="true">$</span>
          <input id="calc-amount" type="number" min={1} step={1} inputMode="numeric" value={amount || ''}
            onChange={(event) => setAmount(Math.min(1_000_000, Math.max(0, Number(event.target.value) || 0)))} />
        </div>
      </div>
      <div className="donate-calc-result" aria-live="polite">
        <p className="donate-calc-total font-display">{money(amount)} <span>could cover</span></p>
        {parts.length ? (
          <ul>
            {parts.map((part) => <li key={part.label}><strong>{part.count}</strong> {part.label}</li>)}
          </ul>
        ) : <p className="donate-calc-empty">Enter an amount to see what it can do.</p>}
        <GiveLink url={url} className="mt-6">Give {amount ? money(amount) : 'now'} <span aria-hidden="true">→</span></GiveLink>
        <p className="donate-calc-note">You choose the amount again on our secure GiveLively page.</p>
      </div>
    </div>
  )
}

/**
 * Donate landing page (client review, 16 Dec 2026): small gifts, Send a Faculty, Travel With Us,
 * a giving calculator, a map of where gifts travel and the "Because You Gave" wall.
 * Every Give button goes to GiveLively. Details and amounts are confirmed in January.
 */
export function DonatePage() {
  const { copy } = useSiteConfig()
  const page = copy.donate
  const giveUrl = page.giveUrl || GIVELIVELY_URL
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: getLocations })
  const [activeCountry, setActiveCountry] = useState<string | null>(null)
  const gratitude = page.gratitude ?? []

  return (
    <>
      <SEO title={page.heroTitle} description={page.intro} path="/donate" />
      <PageHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />

      <div className="donate-page">
        {/* Travel With Us */}
        <section className="donate-band donate-journey" aria-labelledby="journey-title">
          <div className="mx-auto max-w-6xl px-4">
            <p className="donate-eyebrow">Travel with us</p>
            <h2 id="journey-title" className="donate-title font-display">You may not be able to travel, but your gift can.</h2>
            <p className="donate-lead">{page.intro}</p>
            <ol className="donate-journey-steps">
              {GIFT_JOURNEY.map((step, i) => (
                <li key={step.title}>
                  <span className="donate-journey-n" aria-hidden="true">{i + 1}</span>
                  <h3 className="font-display">{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Small gifts + Send a Faculty */}
        <section className="donate-band" aria-labelledby="small-title">
          <div className="mx-auto max-w-6xl px-4">
            <p className="donate-eyebrow">Small gifts, real journeys</p>
            <h2 id="small-title" className="donate-title font-display">Every gift helps a faculty member reach a training</h2>
            <div className="donate-gifts">
              {SMALL_GIFTS.map((gift) => (
                <article key={gift.id} className="donate-gift">
                  <span className="donate-gift-icon"><GiftIcon icon={gift.icon} /></span>
                  <h3 className="font-display">{gift.title}</h3>
                  <p className="donate-gift-amount font-display">{money(gift.amount)}{gift.monthly ? <span> / month</span> : null}</p>
                  <p>{gift.body}</p>
                  <GiveLink url={giveUrl} className="donate-give-outline">{gift.monthly ? 'Give monthly' : 'Give'} <span aria-hidden="true">→</span></GiveLink>
                </article>
              ))}
              <article className="donate-gift donate-gift-feature">
                <span className="donate-gift-icon"><GiftIcon icon="plane" /></span>
                <h3 className="font-display">{SEND_A_FACULTY.title}</h3>
                <p className="donate-gift-amount font-display">{money(SEND_A_FACULTY.amount)}</p>
                <p>{SEND_A_FACULTY.body}</p>
                <GiveLink url={giveUrl}>Send a faculty <span aria-hidden="true">→</span></GiveLink>
              </article>
            </div>
          </div>
        </section>

        {/* Giving calculator */}
        <section className="donate-band donate-calc-band" aria-labelledby="calc-title">
          <div className="mx-auto max-w-6xl px-4">
            <p className="donate-eyebrow">Giving calculator</p>
            <h2 id="calc-title" className="donate-title font-display">See what your gift can do</h2>
            <GivingCalculator url={giveUrl} />
          </div>
        </section>
      </div>

      {/* See Where Your Gift Travels */}
      <div className="donate-map">
        <WhereWeServeSection
          locations={locations ?? []}
          activeCountry={activeCountry}
          onSelect={setActiveCountry}
          title="See where your gift travels"
          subtitle="Choose a country to see the training your gift helps faculty reach."
        />
      </div>

      <div className="donate-page">
        {/* Because You Gave */}
        <section className="donate-band donate-wall" aria-labelledby="wall-title">
          <div className="mx-auto max-w-6xl px-4">
            <p className="donate-eyebrow">Because you gave</p>
            <h2 id="wall-title" className="donate-title font-display">A wall of gratitude</h2>
            <p className="donate-lead">Thank you to everyone whose gifts send faculty to train healthcare workers.</p>
            <div className="donate-wall-grid">
              {gratitude.map((item) => (
                <figure key={item.id} className="donate-wall-card">
                  {item.photoUrl ? <img src={item.photoUrl} alt="" loading="lazy" /> : <span className="donate-wall-initial" aria-hidden="true">{item.name.slice(0, 1)}</span>}
                  <blockquote>“{item.message}”</blockquote>
                  <figcaption>{item.name}{item.place ? <span> · {item.place}</span> : null}</figcaption>
                </figure>
              ))}
              <figure className="donate-wall-card donate-wall-invite">
                <span className="donate-wall-initial" aria-hidden="true">+</span>
                <blockquote>Why do you give? Share a few words and, with your permission, we will add you to this wall.</blockquote>
                <figcaption><a href="mailto:info@coginternational.org?subject=Because%20I%20gave">Share your story →</a></figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="donate-band" aria-labelledby="other-title">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="other-title" className="donate-title font-display">Other ways to give</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <Card as="article">
                <h3 className="font-display text-xl text-teal-deep">{page.mailTitle}</h3>
                <p className="mt-3 text-sm text-ink-muted">{page.mailBody}</p>
              </Card>
              <Card as="article">
                <h3 className="font-display text-xl text-teal-deep">{page.stockTitle}</h3>
                <p className="mt-3 text-sm text-ink-muted">{page.stockBody}</p>
              </Card>
              <Card as="article">
                <h3 className="font-display text-xl text-teal-deep">{page.legacyTitle}</h3>
                <p className="mt-3 text-sm text-ink-muted">{page.legacyBody}</p>
              </Card>
            </div>

            {page.faqTitle && page.faqs?.length ? (
              <>
                <h2 id="faqs" className="mb-6 mt-16 font-display text-2xl text-teal-deep">{page.faqTitle}</h2>
                <div className="space-y-4">
                  {page.faqs.map((faq) => (
                    <Card key={faq.id} as="article">
                      <h3 className="font-semibold text-teal-deep">{faq.question}</h3>
                      <p className="mt-2 text-ink-muted">{faq.answer}</p>
                    </Card>
                  ))}
                </div>
              </>
            ) : null}
            <Card className="mt-12">
              <h2 className="font-display text-2xl text-teal-deep">Stay connected</h2>
              <p className="mt-2 text-ink-muted">Subscribe for stories of transformation and ways to give.</p>
              <div className="mt-6 max-w-md">
                <NewsletterForm />
              </div>
            </Card>
          </div>
        </section>
      </div>
    </>
  )
}
