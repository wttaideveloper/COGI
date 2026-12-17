import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SEO } from '@/components/ui/SEO'
import { PageHero, Card } from '@/components/ui/Card'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { WhereWeServeSection } from '@/components/home/WhereWeServeSection'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { getLocations } from '@/api/locations'
import { GIVELIVELY_URL } from '@/lib/giving'
import { GIFT_JOURNEY, IMPACT, PATIENTS_PER_PARTICIPANT, giftImpact, giveLink, type Frequency } from '@/lib/donateIdeas'

const percent = (n: number) => `${Number((n * 100).toFixed(1))}%`
const count = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits })
const money2 = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 ? 2 : 0 })
const ROUTE = 'M24 78 C 120 78, 140 30, 240 36 S 380 88, 460 56 S 540 30, 576 32'

/**
 * Impact calculator (client design, 17 Dec 2026): pick or type an amount, one-time or monthly,
 * and see how much of one training program it funds. The route fills as the gift grows, and
 * Give opens GiveLively with the amount and frequency filled in.
 */
function ImpactCalculator({ url }: { url: string }) {
  const [amount, setAmount] = useState(IMPACT.defaultAmount)
  const [typed, setTyped] = useState(String(IMPACT.defaultAmount))
  const [frequency, setFrequency] = useState<Frequency>('once')
  const [error, setError] = useState('')
  const impact = giftImpact(amount, frequency)
  const filled = Math.min(impact.programs, 1)
  const full = Math.floor(impact.programs)
  const part = impact.programs - full
  const label = frequency === 'monthly' ? `${money2(amount)} a month` : money2(amount)

  const choose = (value: number, fromInput = false) => {
    if (fromInput) setTyped(Number.isNaN(value) ? '' : String(value))
    if (!(value >= 1)) { setError('Enter an amount of 1 or more.'); return }
    if (value > IMPACT.maxAmount) { setError(`For gifts above ${money2(IMPACT.maxAmount)}, please contact us.`); return }
    setError('')
    setAmount(value)
    if (!fromInput) setTyped(String(value))
  }

  let headline = frequency === 'monthly' ? `Your ${money2(amount)} a month adds up to ${money2(impact.total)} a year, which funds ` : `Your ${money2(amount)} gift funds `
  headline += full >= 1
    ? `${full} full ${full === 1 ? 'program' : 'programs'}${part >= 0.01 ? ` and ${Math.round(part * 100)}% of another.` : '.'}`
    : `${Math.max(1, Math.round(impact.programs * 100))}% of one program.`

  return (
    <div className="impact-calc">
      <section className="impact-calc-panel" aria-labelledby="give-h">
        <h3 id="give-h" className="font-display">Your gift</h3>
        <div className="impact-calc-seg" role="group" aria-label="Giving frequency">
          <button type="button" aria-pressed={frequency === 'once'} onClick={() => setFrequency('once')}>One time</button>
          <button type="button" aria-pressed={frequency === 'monthly'} onClick={() => setFrequency('monthly')}>Monthly</button>
        </div>
        <div className="impact-calc-presets" role="group" aria-label="Suggested amounts">
          {IMPACT.presets.map(value => (
            <button key={value} type="button" aria-pressed={amount === value} onClick={() => choose(value)}>{money2(value)}</button>
          ))}
        </div>
        <label htmlFor="impact-amount" className="impact-calc-label">Or enter an amount</label>
        <div className="impact-calc-field">
          <span aria-hidden="true">$</span>
          <input id="impact-amount" type="number" inputMode="decimal" min={1} max={IMPACT.maxAmount} step={1} value={typed}
            aria-describedby="impact-error" onChange={event => choose(parseFloat(event.target.value), true)} />
        </div>
        <p className="impact-calc-error" id="impact-error" role="alert">{error}</p>
        <a className="impact-calc-give" href={giveLink(url, amount, frequency)} target="_blank" rel="noopener noreferrer">Give {label}</a>
        <p className="impact-calc-note">On the next page, please choose {frequency === 'monthly' ? 'Monthly' : 'One-Time'} and enter {money2(amount)}.</p>
      </section>

      <section className="impact-calc-panel" aria-label="Your impact" aria-live="polite">
        <p className="impact-calc-headline font-display">{headline}</p>
        <svg className="impact-calc-route" viewBox="0 0 600 110" role="img" aria-label="A route from the faculty member's home to the training site. It fills as your gift grows.">
          <path className="base" d={ROUTE} fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 12" />
          <path className="done" d={ROUTE} fill="none" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - filled} />
          <circle className={`stop ${filled > 0 ? 'on' : ''}`} cx="24" cy="78" r="9" />
          <circle className={`stop ${filled >= 1 ? 'on' : ''}`} cx="576" cy="32" r="9" />
        </svg>
        {/* Costs and results in two tidy columns, each a vertical list (client, 17 Dec 2026). */}
        <div className="impact-calc-split">
        <ul className="impact-calc-legs">
          {impact.legs.map(leg => (
            <li key={leg.name}>
              <div className="impact-calc-leg-top"><span>{leg.name}</span><span>{money2(Math.round(leg.given * 100) / 100)} ({leg.share * 100}%)</span></div>
              <p className="impact-calc-leg-sub">{leg.sub} · {money2(leg.cost)}</p>
              <div className="impact-calc-bar"><i style={{ width: percent(leg.filled) }} /></div>
            </li>
          ))}
        </ul>
        <div className="impact-calc-stats">
          <div>
            <b className="font-display">{impact.programs < 1 ? `${count(Math.floor(impact.programs * 100))}%` : count(Math.floor(impact.programs * 10) / 10, 1)}</b>
            <span>{(impact.programs < 1 ? 'of one full program' : impact.programs < 1.1 ? 'program funded' : 'programs funded') + (frequency === 'monthly' ? ' in a year' : '')}</span>
          </div>
          <div><b className="font-display">{count(impact.participants)}</b><span>participants trained</span></div>
          <div><b className="font-display">{count(impact.patients)}</b><span>new patients reached in a year</span></div>
        </div>
        </div>
        <div className="impact-calc-how">
        <p>
          Estimate: each participant engages {IMPACT.patientsPerDay} new patients a day × {IMPACT.daysPerWeek} days × {IMPACT.weeksPerMonth} weeks × {IMPACT.monthsPerYear} months = {count(PATIENTS_PER_PARTICIPANT)} new patients a year. A program trains {IMPACT.participants} participants.
        </p>
        <p>{IMPACT.note}</p>
        </div>
      </section>
    </div>
  )
}

/**
 * Donate landing page (client review, 16 Dec 2026): Travel With Us, the impact calculator, a map of where gifts travel and the "Because You Gave" wall.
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

        {/* Giving calculator */}
        <section className="donate-band donate-calc-band" aria-labelledby="calc-title">
          <div className="mx-auto max-w-6xl px-4">
            <div className="donate-calc-head">
              <p className="donate-eyebrow">Impact calculator</p>
              <h2 id="calc-title" className="donate-title font-display">See what your gift makes possible for one program</h2>
              <p className="donate-lead">Faculty travel to the communities they train. Choose an amount to see how much of one program you fund.</p>
            </div>
            <ImpactCalculator url={giveUrl} />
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
