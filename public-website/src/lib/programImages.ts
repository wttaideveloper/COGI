import { siteImages } from '@/data/siteCopy'

const bySlug: Record<string, string> = {
  'kingdom-of-god': siteImages.historicGathering,
  'missional-training': siteImages.clinic,
  'care-for-the-caregiver': siteImages.careHands,
  'missional-church-healthcare': siteImages.hope,
}
const rotation = [siteImages.historicGathering, siteImages.clinic, siteImages.careHands, siteImages.hope, siteImages.enable]

/** One photograph per programme, shared by the homepage, Programs page and programme pages. */
export function programImage(slug: string, index = 0, uploaded?: string) {
  return uploaded || bySlug[slug] || rotation[index % rotation.length]
}
