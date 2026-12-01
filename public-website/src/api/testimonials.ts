import { fetchFromStrapi } from '@/services/strapi'
import { fallbackTestimonials } from '@/data/fallback'
import type { Testimonial } from '@/types'

const STRAPI_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337'

/** Stable in-page anchor for a testimonial, e.g. /resources/testimonials#joash. */
export function testimonialAnchor(testimonial: Pick<Testimonial, 'author'>) {
  return testimonial.author.toLowerCase().replace(/^(dr|mr|mrs|ms|rev)\.?\s+/, '').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** The homepage features up to four testimonials marked as featured. */
export function homepageTestimonials(items: Testimonial[]) {
  return items.filter(item => item.featured).slice(0, 4)
}

function stripHtml(value: unknown) {
  return String(value ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim()
}

function mapTestimonial(raw: Record<string, unknown>): Testimonial {
  const attrs = (raw.attributes && typeof raw.attributes === 'object' ? raw.attributes : raw) as Record<string, unknown>
  const program = attrs.program
  const programLabel = program && typeof program === 'object'
    ? String((program as { title?: string }).title || '')
    : String(program || '')
  const image = attrs.image as { url?: string; data?: { attributes?: { url?: string } } } | null | undefined
  // Strapi media object, or a plain URL from the admin's local publishing snapshot.
  const imagePath = image?.url || image?.data?.attributes?.url || (typeof attrs.imageUrl === 'string' ? attrs.imageUrl : '')
  return {
    id: String(raw.documentId ?? raw.id ?? ''),
    quote: stripHtml(attrs.quote),
    author: String(attrs.author || ''),
    caption: attrs.caption ? String(attrs.caption) : undefined,
    photoUrl: imagePath ? (/^(https?:|data:|\/images\/)/.test(imagePath) ? imagePath : STRAPI_URL + imagePath) : undefined,
    role: attrs.authorTitle ? String(attrs.authorTitle) : undefined,
    country: attrs.country ? String(attrs.country) : undefined,
    program: programLabel || undefined,
    featured: Boolean(attrs.featured),
    mediaType: attrs.mediaType === 'video' ? 'video' : 'written',
    videoUrl: attrs.videoUrl ? String(attrs.videoUrl) : undefined,
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const data = await fetchFromStrapi<{ data: Array<Record<string, unknown>> }>('/testimonials', {
    sort: 'featured:desc',
    populate: '*',
  })
  if (!data) return fallbackTestimonials
  return data.data.map(mapTestimonial)
}
