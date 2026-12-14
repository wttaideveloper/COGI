import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue, type Variants } from 'framer-motion'

/** Motion pieces for the homepage design preview. Every one renders static when reduced motion is on. */

const EASE = [0.16, 1, 0.3, 1] as const

/** Soft spring so scroll-linked movement glides instead of tracking the scrollbar exactly. */
const GLIDE = { stiffness: 70, damping: 22, mass: 0.6, restDelta: 0.0005 }

/**
 * Scroll-linked movement runs in JavaScript, which trails the finger on phones and reads as lag,
 * so it is kept for screens 768px and wider.
 */
function useWideScreen() {
  const query = '(min-width: 768px)'
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const change = () => setWide(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return wide
}

/** Thin gradient bar along the top of the window showing how far down the page you are. */
export function ScrollProgress({ reduced }: { reduced: boolean }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 })
  if (reduced) return null
  return <motion.div className="hd-progress" style={{ scaleX }} aria-hidden="true" />
}

const wordParent: Variants = { hidden: {}, show: (delay: number = 0) => ({ transition: { staggerChildren: 0.07, delayChildren: delay } }) }
const wordChild: Variants = {
  hidden: { y: '100%', opacity: 0 },
  show: { y: '0%', opacity: 1, transition: { duration: 1.1, ease: EASE } },
}

/** Heading whose words rise into place one after another. */
export function WordReveal({ text, as = 'h2', id, className, reduced, delay = 0, onLoad }: {
  text: string; as?: 'h1' | 'h2'; id?: string; className?: string; reduced: boolean; delay?: number; onLoad?: boolean
}) {
  const Tag = as
  if (reduced) return <Tag id={id} className={className}>{text}</Tag>
  const MotionTag = as === 'h1' ? motion.h1 : motion.h2
  const words = text.split(/\s+/).filter(Boolean)
  const trigger = onLoad ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.6 } }
  return (
    <MotionTag id={id} className={className} initial="hidden" custom={delay} variants={wordParent} {...trigger}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="hd-word" aria-hidden="true"><motion.span variants={wordChild}>{word}</motion.span></span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </MotionTag>
  )
}

/** Fades and lifts a single element in, staggered by its index. */
export function Rise({ as = 'div', index = 0, className, style, children, reduced, from = 'below' }: {
  as?: 'div' | 'li'; index?: number; className?: string; style?: CSSProperties; children: ReactNode; reduced: boolean; from?: 'below' | 'right' | 'left'
}) {
  if (reduced) {
    const Tag = as
    return <Tag className={className} style={style}>{children}</Tag>
  }
  const MotionTag = as === 'li' ? motion.li : motion.div
  const offset = from === 'right' ? { x: 40 } : from === 'left' ? { x: -40 } : { y: 32 }
  return (
    <MotionTag
      className={className}
      style={style}
      initial={{ opacity: 0, scale: 0.985, ...offset }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.2, ease: EASE, delay: index * 0.1 }}
    >
      {children}
    </MotionTag>
  )
}

/** Opens an image from a smaller rounded window to its full frame. */
export function ClipReveal({ className, children, reduced }: { className?: string; children: ReactNode; reduced: boolean }) {
  if (reduced) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(14% 12% 14% 12% round 2rem)', opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(-20% -20% -20% -20% round 0rem)', opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.6, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Moves its content slower than the page while scrolling. */
export function Parallax({ className, children, distance = 60, reduced }: { className?: string; children: ReactNode; distance?: number; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(useSpring(scrollYProgress, GLIDE), [0, 1], [-distance, distance])
  const wide = useWideScreen()
  return (
    <div ref={ref} className={className}>
      <motion.div className="hd-parallax-inner" style={reduced || !wide ? undefined : { y }}>{children}</motion.div>
    </div>
  )
}

/** Hero: footage eases in closer and the words drift up and fade as you scroll past. */
export function HeroScene({ media, children, after, reduced }: { media: ReactNode; children: ReactNode; after?: ReactNode; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scrollYProgress = useSpring(raw, GLIDE)
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const still = reduced || !useWideScreen()
  return (
    <section ref={ref} className="hd-hero" aria-label="Welcome">
      <motion.div className="hd-hero-scale" style={still ? undefined : { scale }}>{media}</motion.div>
      <div className="hd-hero-shade" aria-hidden="true" />
      <motion.div className="hd-hero-copy" style={still ? undefined : { y, opacity }}>{children}</motion.div>
      {after}
    </section>
  )
}

/** Fades content in after a short delay on first load. */
export function LoadIn({ delay = 0, className, children, reduced }: { delay?: number; className?: string; children: ReactNode; reduced: boolean }) {
  if (reduced) return <div className={className}>{children}</div>
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EASE, delay }}>
      {children}
    </motion.div>
  )
}

/* ---------- Scroll-linked pieces: these move with the scrollbar, not just once. ---------- */

/** A panel that grows from a smaller rounded card to full size as it scrolls into view. */
export function ScrollGrow({ className, style, children, reduced, from = 0.88, radius = [72, 40] }: {
  className?: string; style?: CSSProperties; children: ReactNode; reduced: boolean; from?: number; radius?: [number, number]
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const scrollYProgress = useSpring(raw, GLIDE)
  const scale = useTransform(scrollYProgress, [0, 1], [from, 1])
  const borderRadius = useTransform(scrollYProgress, [0, 1], radius)
  const opacity = useTransform(scrollYProgress, [0, 0.35], [0.35, 1])
  return (
    <div ref={ref}>
      <motion.div className={className} style={reduced ? style : { ...style, scale, borderRadius, opacity }}>{children}</motion.div>
    </div>
  )
}

function ScrollWord({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return <motion.span aria-hidden="true" style={{ opacity }}>{children}</motion.span>
}

/** A paragraph whose words light up one by one as you scroll through it. */
export function ScrollWords({ text, className, reduced }: { text: string; className?: string; reduced: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const scrollYProgress = useSpring(raw, GLIDE)
  if (reduced) return <p className={className}>{text}</p>
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <ScrollWord progress={scrollYProgress} range={[index / words.length, Math.min(1, (index + 3) / words.length)]}>{word}</ScrollWord>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </p>
  )
}

/** Two rows of oversized words sliding in opposite directions with the scroll. Decorative. */
export function ScrollMarquee({ items, className, reduced }: { items: string[]; className?: string; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scrollYProgress = useSpring(raw, GLIDE)
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const right = useTransform(scrollYProgress, [0, 1], ['-30%', '0%'])
  const row = [...items, ...items, ...items]
  const line = row.map((item, index) => <span key={`${item}-${index}`}>{item}<i>✦</i></span>)
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <motion.p style={reduced ? undefined : { x: left }}>{line}</motion.p>
      <motion.p className="is-outline" style={reduced ? undefined : { x: right }}>{line}</motion.p>
    </div>
  )
}

/** Leans its content with the speed of the scroll, then settles. */
export function VelocitySkew({ className, children, reduced }: { className?: string; children: ReactNode; reduced: boolean }) {
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 40, stiffness: 120 })
  const skewY = useTransform(velocity, [-3000, 0, 3000], [-2.5, 0, 2.5], { clamp: true })
  return <motion.div className={className} style={reduced ? undefined : { skewY }}>{children}</motion.div>
}

/** Moves its content up or down at a different speed from the page. */
export function Drift({ className, children, distance = 40, reduced }: { className?: string; children: ReactNode; distance?: number; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(useSpring(scrollYProgress, GLIDE), [0, 1], [distance, -distance])
  return <motion.div ref={ref} className={className} style={reduced ? undefined : { y }}>{children}</motion.div>
}

/**
 * On wide screens the section stays pinned while its row of cards slides sideways as you scroll down.
 * On phones, or with reduced motion, it is an ordinary list.
 */
export function HorizontalPin({ header, children, className, trackClassName, reduced }: {
  header?: ReactNode; children: ReactNode; className?: string; trackClassName?: string; reduced: boolean
}) {
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const distance = useMotionValue(0)
  const [pinned, setPinned] = useState(false)
  const [height, setHeight] = useState(0)
  const { scrollYProgress: raw } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const scrollYProgress = useSpring(raw, { stiffness: 90, damping: 24, mass: 0.5, restDelta: 0.0005 })
  const x = useTransform(() => -scrollYProgress.get() * distance.get())

  useEffect(() => {
    const query = window.matchMedia('(min-width: 960px)')
    const measure = () => {
      const on = query.matches && !reduced
      setPinned(on)
      const node = track.current
      const travel = on && node ? Math.max(0, node.scrollWidth - window.innerWidth) : 0
      distance.set(travel)
      setHeight(travel)
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (track.current) observer.observe(track.current)
    query.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    return () => { observer.disconnect(); query.removeEventListener('change', measure); window.removeEventListener('resize', measure) }
  }, [reduced, distance])

  return (
    <div ref={outer} className={className} data-pinned={pinned || undefined} style={pinned ? { height: `calc(100vh + ${height}px)` } : undefined}>
      <div className="hv-pin-sticky">
        {header}
        <motion.ul ref={track} className={trackClassName} style={pinned ? { x } : undefined}>{children}</motion.ul>
      </div>
    </div>
  )
}
