import { useEffect, useRef, useState } from 'react'
import { AboutHero } from '@/components/layout/AboutHero'
import { SEO } from '@/components/ui/SEO'
import { useSiteConfig } from '@/contexts/SiteConfigContext'

export function BeliefsPage() {
  const { copy } = useSiteConfig()
  const beliefs = copy.beliefs
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)

  // Highlight whichever belief is crossing the middle of the viewport.
  useEffect(() => {
    const items = Array.from(list.current?.children ?? [])
    if (!items.length || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(items.indexOf(entry.target))
      })
    }, { rootMargin: '-45% 0px -45% 0px' })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [beliefs.items.length])

  return (
    <>
      <SEO title={beliefs.heroTitle} description={beliefs.intro} path="/about/beliefs" />
      <AboutHero title={beliefs.heroTitle} subtitle={beliefs.heroSubtitle} imageUrl={beliefs.imageUrl} />
      <div className="beliefs-content mx-auto max-w-4xl px-4 py-16 md:py-24">
        <p className="beliefs-statement">{beliefs.intro}</p>
        <ol ref={list} className="beliefs-list">
          {beliefs.items.map((belief, index) => (
            <li key={belief.id} className="belief-item" data-active={index === active}>
              <span className="belief-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="belief-title">{belief.title}</h2>
                <p className="belief-body">{belief.content}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
