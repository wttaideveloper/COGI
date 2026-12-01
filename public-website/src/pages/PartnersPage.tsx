import { AboutHero } from '@/components/layout/AboutHero'
import { useQuery } from '@tanstack/react-query'
import { getPartners } from '@/api/partners'
import { SEO } from '@/components/ui/SEO'
import { Skeleton } from '@/components/ui/Card'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import type { Partner } from '@/types'

function PartnerTile({ partner }: { partner: Partner }) {
  const body = (
    <>
      {partner.logoUrl ? (
        <>
          <span className="partner-logo"><img src={partner.logoUrl} alt="" loading="lazy" /></span>
          <span className="partner-name">{partner.name}</span>
        </>
      ) : (
        <span className="partner-wordmark">{partner.name}</span>
      )}
      {partner.url ? <span className="partner-visit" aria-hidden="true">Visit website ↗</span> : null}
    </>
  )
  return partner.url ? (
    <a href={partner.url} target="_blank" rel="noopener noreferrer" className="partner-tile" aria-label={`${partner.name} (opens in a new tab)`}>{body}</a>
  ) : (
    <div className="partner-tile">{body}</div>
  )
}

export function PartnersPage() {
  const { data: partners, isLoading } = useQuery({ queryKey: ['partners'], queryFn: getPartners })
  const { copy } = useSiteConfig()
  const page = copy.partners

  return (
    <>
      <SEO title={page.heroTitle} description={page.heroSubtitle} path="/about/partners" />
      <AboutHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="about-body mx-auto max-w-6xl px-4 py-16">
        {isLoading ? (
          <div className="partner-grid">{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-44" />)}</div>
        ) : (
          <ul className="partner-grid">
            {partners?.map((partner) => <li key={partner.id}><PartnerTile partner={partner} /></li>)}
          </ul>
        )}
      </div>
    </>
  )
}
