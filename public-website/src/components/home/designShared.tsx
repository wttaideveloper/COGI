import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useInView } from 'framer-motion'

/** Helpers shared by the homepage design previews. */

/** Clips used until the CMS lists its own rotation. */
export const FALLBACK_CLIPS = ['/videos/intro.mp4', '/videos/kenya-story.mp4', '/videos/india-story.mp4']

export function isVideoFile(url: string) {
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(url) || url.startsWith('blob:') || url.startsWith('data:video')
}

export function plainText(value: unknown) {
  return String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
}

/** Counts a figure such as "5,000+" up from zero when it scrolls into view. */
export function CountUp({ value, reduced }: { value: string; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const match = value.match(/^(\D*)([\d,.]+)(.*)$/)
  const target = match ? Number(match[2].replace(/,/g, '')) : NaN
  const [shown, setShown] = useState(reduced || !Number.isFinite(target) ? value : `${match?.[1] ?? ''}0${match?.[3] ?? ''}`)
  useEffect(() => {
    if (!inView || reduced || !match || !Number.isFinite(target)) { setShown(value); return }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(`${match[1]}${Math.round(target * eased).toLocaleString('en-US')}${match[3]}`)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, reduced])
  return <span ref={ref}>{shown}</span>
}

export const IMPACT_ICONS = [
  <path key="globe" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9m0-18C9.5 5.4 8.2 8.4 8.2 12s1.3 6.6 3.8 9M3.5 9h17M3.5 15h17" />,
  <path key="people" d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM20 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.5 3.6a3.5 3.5 0 0 1 0 6.8" />,
  <path key="book" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8M8 11h6" />,
  <path key="heart" d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z" />,
]

/** Lets cards marked data-spot light up where the pointer is. */
export function followPointer(event: ReactPointerEvent) {
  const card = (event.target as HTMLElement).closest<HTMLElement>('[data-spot]')
  if (!card) return
  const box = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${event.clientX - box.left}px`)
  card.style.setProperty('--my', `${event.clientY - box.top}px`)
}

