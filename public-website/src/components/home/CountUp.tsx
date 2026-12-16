import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Splits "1,000+" into prefix, number and suffix so the number can count up. */
function parse(value: string) {
  const match = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/)
  if (!match) return null
  const digits = match[2].replace(/,/g, '')
  return { prefix: match[1], target: Number(digits), decimals: digits.split('.')[1]?.length ?? 0, grouped: match[2].includes(','), suffix: match[3] }
}

/** Counts a statistic up from zero the first time it scrolls into view. */
export function CountUp({ value, durationMs = 1600 }: { value: string; durationMs?: number }) {
  const reduced = useReducedMotion()
  const parts = parse(value)
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState<number | null>(null)

  useEffect(() => {
    if (!parts || reduced || !ref.current) return undefined
    const node = ref.current
    let frame = 0
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs)
        setShown(parts.target * (1 - Math.pow(1 - t, 3)))
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, { threshold: 0.4 })
    setShown(0)
    observer.observe(node)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced, durationMs])

  if (!parts || shown === null) return <span ref={ref}>{value}</span>
  const number = shown.toLocaleString('en-US', {
    minimumFractionDigits: parts.decimals,
    maximumFractionDigits: parts.decimals,
    useGrouping: parts.grouped,
  })
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{parts.prefix}{number}{parts.suffix}</span>
    </span>
  )
}
