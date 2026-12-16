import type { HeroSlide } from '@/components/home/HeroSlider'

/**
 * Homepage hero (review, 14 Dec 2026): a slide show of COGI's own photographs only.
 * The bundled stock videos are never used in the hero; they were slow to start and not COGI footage.
 */
export const COGI_HERO_SLIDES: HeroSlide[] = [
  { id: 'cogi-community', imageUrl: '/images/cogi-community.jpg', alt: 'COGI participants gathered outdoors for a group photograph' },
  { id: 'cogi-workshop', imageUrl: '/images/homepage-workshop.jpg', alt: 'Participants seated at tables during a COGI workshop' },
  { id: 'cogi-kenya', imageUrl: '/images/cogi-kenya.jpg', alt: 'COGI participants together in Kenya' },
  { id: 'cogi-church', imageUrl: '/images/cogi-church.jpg', alt: 'A COGI speaker addressing a gathering' },
  { id: 'cogi-train', imageUrl: '/images/cogi-train.jpg', alt: 'A COGI facilitator teaching a training session' },
  { id: 'cogi-india', imageUrl: '/images/homepage-c4c-india.jpg', alt: 'Care for the Caregiver participants in India' },
  { id: 'cogi-gathering', imageUrl: '/images/cogi-gathering.jpg', alt: 'Healthcare professionals at a COGI gathering' },
]

/** Stock clips shipped with the site; anything else (an uploaded COGI film, YouTube, Vimeo) is allowed. */
const STOCK_VIDEO = /\/videos\/(intro|community-health-workers|cpr-training|village-care|ward-care|kenya-story|india-story)\.(mp4|webm)$/i

export function isStockVideo(url?: string): boolean {
  return Boolean(url && STOCK_VIDEO.test(url.split(/[?#]/)[0]))
}

type HeroSettings = {
  heroMedia?: 'video' | 'images'
  heroVideoUrl?: string
  heroSlides?: HeroSlide[]
}

export function heroMedia(settings: HeroSettings): { mode: 'video' | 'images'; videoUrl?: string; slides: HeroSlide[] } {
  const uploaded = (settings.heroSlides || []).filter(slide => slide.imageUrl)
  // A single leftover poster image is the old default, not a chosen slide show.
  const slides = uploaded.length > 1 ? uploaded : COGI_HERO_SLIDES
  const videoUrl = settings.heroVideoUrl
  if (settings.heroMedia === 'video' && videoUrl && !isStockVideo(videoUrl)) return { mode: 'video', videoUrl, slides }
  return { mode: 'images', slides }
}
