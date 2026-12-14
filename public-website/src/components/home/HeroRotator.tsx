import { useEffect, useRef, useState } from 'react'

export type HeroTransition = 'fade' | 'slide' | 'zoom' | 'blur' | 'wipe' | 'mix'

/** In "mix" mode each clip comes in with its own effect, so every change looks different. */
const MIX: Exclude<HeroTransition, 'mix'>[] = ['wipe', 'zoom', 'slide', 'blur']

type Props = {
  /** Video files (.mp4/.webm) played one after another. */
  sources: string[]
  poster?: string
  transition?: HeroTransition
  /** Seconds each clip plays; 0 plays each clip to its end. */
  clipSeconds?: number
  reduced?: boolean
}

/**
 * Full-bleed hero that moves through several videos with a CMS-chosen transition.
 * Only the current and next clips load; a pause button stops the rotation (WCAG 2.2.2).
 */
/** Data-saver or 2G: play one clip instead of downloading the whole rotation. */
function prefersLite() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return Boolean(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? ''))
}

export function HeroRotator({ sources, poster, transition = 'fade', clipSeconds = 10, reduced }: Props) {
  const [lite] = useState(prefersLite)
  const all = sources.filter(Boolean)
  const clips = lite ? all.slice(0, 1) : all
  const [active, setActive] = useState(0)
  // The outgoing clip stays visible underneath while the next one transitions in.
  const [previous, setPrevious] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const videos = useRef<Array<HTMLVideoElement | null>>([])
  const root = useRef<HTMLDivElement>(null)
  // Playback stops while the hero is scrolled away or the tab is hidden, so the rest of the page stays smooth.
  const [onScreen, setOnScreen] = useState(true)
  // The next clip downloads once the current one has played a little, not all at once on arrival.
  const [warm, setWarm] = useState(false)
  const running = !paused && !reduced && onScreen

  useEffect(() => {
    const node = root.current
    if (!node) return
    let inView = true
    const update = () => setOnScreen(inView && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update() })
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])
  const activeRef = useRef(0)
  const count = clips.length
  const next = count ? (active + 1) % count : 0

  const goTo = (index: number) => {
    if (index === active) return
    setPrevious(active)
    setActive(index)
    setWarm(false)
    setProgress(0)
  }

  useEffect(() => {
    activeRef.current = active
    videos.current.forEach((video, index) => {
      if (!video) return
      if (index === active) {
        video.currentTime = 0
        if (running) void video.play().catch(() => undefined)
      } else {
        // Let the outgoing clip finish its transition before stopping it.
        window.setTimeout(() => { if (activeRef.current !== index) video.pause() }, 1400)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(() => {
    const video = videos.current[active]
    if (!video) return
    if (running) void video.play().catch(() => undefined)
    else video.pause()
  }, [running, active])

  const onTime = (index: number) => {
    const video = videos.current[index]
    if (!video || index !== active || !video.duration) return
    const limit = clipSeconds > 0 ? Math.min(clipSeconds, video.duration) : video.duration
    setProgress(Math.min(1, video.currentTime / limit))
    if (!warm && video.currentTime > Math.min(3, limit / 2)) setWarm(true)
    if (count > 1 && video.currentTime >= limit - 0.05) goTo((active + 1) % count)
  }

  if (!count) {
    return poster ? <img src={poster} alt="" className="hd-hero-layer is-active" /> : null
  }

  return (
    <div ref={root} className="hd-hero-media" data-transition={transition}>
      {clips.map((src, index) => (
        <video
          key={`${src}-${index}`}
          ref={node => { videos.current[index] = node }}
          className={`hd-hero-layer${index === active ? ' is-active' : index === previous ? ' is-prev' : ''}`}
          data-enter={transition === 'mix' ? MIX[index % MIX.length] : undefined}
          src={src}
          poster={index === 0 ? poster : undefined}
          muted
          playsInline
          loop={count === 1}
          autoPlay={index === 0 && !reduced}
          preload={index === active || (warm && index === next) ? 'auto' : 'none'}
          aria-hidden="true"
          onTimeUpdate={() => onTime(index)}
          onEnded={() => { if (index === active && count > 1) goTo((active + 1) % count) }}
        />
      ))}
      {count > 1 || !reduced ? (
        <div className="hd-hero-controls">
          {count > 1 ? (
            <ol className="hd-hero-dots" aria-label="Hero videos">
              {clips.map((src, index) => (
                <li key={`${src}-dot-${index}`}>
                  <button
                    type="button"
                    aria-label={`Show video ${index + 1} of ${count}`}
                    aria-current={index === active}
                    onClick={() => goTo(index)}
                  >
                    <span style={{ transform: `scaleX(${index === active ? progress : index < active ? 1 : 0})` }} />
                  </button>
                </li>
              ))}
            </ol>
          ) : null}
          <button type="button" className="hd-hero-pause" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play background video' : 'Pause background video'}>
            {paused ? (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
            )}
          </button>
        </div>
      ) : null}
    </div>
  )
}
