import { fetchFromStrapi } from '@/services/strapi'
import { fallbackPartners } from '@/data/fallback'
import type { Partner } from '@/types'

// COGI confirmed (review, 30 Nov 2026) that these organisations are not partners,
// so they stay hidden even if an older CMS record still lists them.
const NOT_PARTNERS = /(EMFI|Evangelical Medical Fellowship|Duncan|Global Advance)/i

function sanitizePartners(rows: Partner[]): Partner[] {
  return rows.filter((partner) => partner.name && !NOT_PARTNERS.test(partner.name) && !/placeholder/i.test(partner.description || ''))
}

export async function getPartners(): Promise<Partner[]> {
  const data = await fetchFromStrapi<{ data: Array<Partner & { logo?: { url?: string } | null }> }>('/partners', {
    sort: 'order:asc',
    populate: '*',
  })
  const rows = sanitizePartners((data?.data ?? []).map(partner => ({
    ...partner,
    logoUrl: partner.logo?.url ? (partner.logo.url.startsWith('http') ? partner.logo.url : (import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337') + partner.logo.url) : partner.logoUrl,
  })))
  if (!data) return sanitizePartners(fallbackPartners)
  return rows
}
