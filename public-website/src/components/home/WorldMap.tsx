import { createEarthRenderer, MASK_STEP } from '@/lib/earthRenderer'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { Location } from '@/types'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { resolveMapPalette } from '@/lib/mapColors'

type Props = {
  locations: Location[]
  activeCountry: string | null
  onSelect: (country: string | null) => void
}

type View = { lat: number; lng: number }

/** ISO 3166-1 alpha-3 codes used as class names in /images/world-equirectangular.svg. */
const COUNTRY_CODES: Record<string, string> = {
  Australia: 'AUS', Brazil: 'BRA', Cameroon: 'CMR', Canada: 'CAN', Ethiopia: 'ETH', Ghana: 'GHA', India: 'IND',
  Indonesia: 'IDN', Kenya: 'KEN', Malawi: 'MWI', Malaysia: 'MYS', Nepal: 'NPL', 'New Zealand': 'NZL', Nigeria: 'NGA',
  Pakistan: 'PAK', 'Papua New Guinea': 'PNG', Philippines: 'PHL', Rwanda: 'RWA', Singapore: 'SGP', 'South Africa': 'ZAF',
  'South Sudan': 'SSD', 'Sri Lanka': 'LKA', Tanzania: 'TZA', Thailand: 'THA', Uganda: 'UGA', 'United Kingdom': 'GBR',
  'United States': 'USA', Zambia: 'ZMB', Zimbabwe: 'ZWE',
}
const MASK_W = 2048
const MASK_H = 1024
const SPIN_DEG_PER_SEC = 7
const rad = Math.PI / 180
const initialView: View = { lat: 12, lng: 42 }

function surface(lat: number, lng: number) {
  const radius = Math.cos(lat * rad)
  return { x: radius * Math.sin(lng * rad), y: Math.sin(lat * rad), z: radius * Math.cos(lng * rad) }
}

/** Screen point on the unit disc (x right, y up) back to latitude/longitude for a view. */
function unproject(x: number, y: number, view: View) {
  const square = x * x + y * y
  if (square > 1) return null
  const z = Math.sqrt(1 - square)
  const a = view.lng * rad, b = view.lat * rad
  const worldY = Math.cos(b) * y + Math.sin(b) * z
  const forward = -Math.sin(b) * y + Math.cos(b) * z
  const worldX = Math.cos(a) * x + Math.sin(a) * forward
  const worldZ = -Math.sin(a) * x + Math.cos(a) * forward
  return { lat: Math.asin(Math.max(-1, Math.min(1, worldY))) / rad, lng: Math.atan2(worldX, worldZ) / rad }
}

function angularDistance(a: View, b: View) {
  const p = surface(a.lat, a.lng), q = surface(b.lat, b.lng)
  return Math.acos(Math.max(-1, Math.min(1, p.x * q.x + p.y * q.y + p.z * q.z))) / rad
}

/** Rasterises served countries into an equirectangular id mask (red = id * MASK_STEP). */
async function buildCountryMask(locations: Location[]) {
  const svg = await fetch('/images/world-equirectangular.svg').then(response => response.ok ? response.text() : '')
  if (!svg) return null
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const canvas = document.createElement('canvas')
  canvas.width = MASK_W
  canvas.height = MASK_H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, MASK_W, MASK_H)
  ctx.setTransform(MASK_W / 360, 0, 0, -MASK_H / 180, MASK_W / 2, MASK_H / 2)
  locations.forEach((loc, index) => {
    const code = (loc.isoCode || COUNTRY_CODES[loc.country] || '').trim().toUpperCase()
    if (!/^[A-Z]{3}$/.test(code)) return
    ctx.fillStyle = `rgb(${(index + 1) * MASK_STEP},0,0)`
    doc.querySelectorAll(`g.country.${code} path`).forEach(path => {
      const d = path.getAttribute('d')
      if (d) ctx.fill(new Path2D(d), 'evenodd')
    })
  })
  const image = ctx.getImageData(0, 0, MASK_W, MASK_H)
  // Antialiased edges produce in-between values that would decode as other countries.
  for (let i = 0; i < image.data.length; i += 4) {
    if (image.data[i] % MASK_STEP) image.data[i] = 0
    image.data[i + 1] = image.data[i + 2] = 0
    image.data[i + 3] = 255
  }
  return image
}

function NationPanel({ selected, onClear }: { selected: Location; onClear: () => void }) {
  return (
    <div className="nation-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-ink">{selected.region}</p>
          <h3 className="mt-1 font-display text-3xl font-semibold leading-tight text-teal-deep">{selected.country}</h3>
        </div>
        <button type="button" onClick={onClear} className="nation-panel-close" aria-label={`Close ${selected.country} details`}>×</button>
      </div>
      {selected.summary ? <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-[0.95rem]">{selected.summary}</p> : null}

      <h4 className="nation-panel-heading">Active programmes</h4>
      {selected.programs.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {selected.programs.map(program => <li key={program} className="nation-chip">{program}</li>)}
        </ul>
      ) : <p className="text-sm text-ink-muted">Programme details coming soon.</p>}

      <h4 className="nation-panel-heading">Partners</h4>
      {selected.partners?.length ? (
        <ul className="space-y-1.5 text-sm text-ink">
          {selected.partners.map(partner => <li key={partner} className="nation-partner">{partner}</li>)}
        </ul>
      ) : <p className="text-sm text-ink-muted">Partner details coming soon.</p>}

    </div>
  )
}

export function WorldMap({ locations, activeCountry, onSelect }: Props) {
  const { homepage } = useSiteConfig()
  const palette = useMemo(() => resolveMapPalette(homepage), [homepage])
  const selected = locations.find(loc => loc.country === activeCountry)
  const reduced = useReducedMotion()
  const [autoSpin, setAutoSpin] = useState(true)
  const [view, setView] = useState(initialView)
  const [land, setLand] = useState<Uint8ClampedArray | null>(null)
  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<ReturnType<typeof createEarthRenderer>>(null)
  const mask = useRef<ImageData | null>(null)
  const viewRef = useRef(initialView)
  const flight = useRef<{ from: View; to: View; start: number } | null>(null)
  const drag = useRef<{ x: number; y: number; lat: number; lng: number; moved: boolean } | null>(null)
  const pointerInside = useRef(false)
  // The globe only loads its texture and animates while it is on (or near) the screen and the tab is visible.
  const [onScreen, setOnScreen] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const node = canvas.current
    if (!node) return
    let inView = false
    const update = () => setOnScreen(inView && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) setSeen(true)
      update()
    }, { rootMargin: '300px 0px' })
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])

  const commitView = (next: View) => { viewRef.current = next; setView(next) }

  // One animation loop: fly to a selected country, otherwise keep turning slowly.
  useEffect(() => {
    if (!onScreen) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const trip = flight.current
      if (trip) {
        const t = Math.min(1, (now - trip.start) / 1100)
        const ease = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
        const dLng = ((trip.to.lng - trip.from.lng + 540) % 360) - 180
        commitView({ lat: trip.from.lat + (trip.to.lat - trip.from.lat) * ease, lng: trip.from.lng + dLng * ease })
        if (t >= 1) flight.current = null
      } else if (autoSpin && !reduced && !drag.current && !pointerInside.current) {
        commitView({ ...viewRef.current, lng: (viewRef.current.lng + SPIN_DEG_PER_SEC * dt) % 360 })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [autoSpin, reduced, onScreen])

  useEffect(() => {
    if (selected?.lat == null || selected.lng == null) return
    const to = { lat: Math.max(-40, Math.min(40, selected.lat)), lng: selected.lng }
    if (reduced) { commitView(to); return }
    flight.current = { from: viewRef.current, to, start: performance.now() }
  }, [selected?.lat, selected?.lng, reduced])

  useEffect(() => {
    if (!seen) return
    if (canvas.current) renderer.current = createEarthRenderer(canvas.current)
    // Created on first view, so apply what was set up before then.
    if (renderer.current) {
      renderer.current.setTints(palette.land, palette.active)
      if (mask.current) renderer.current.setMask(mask.current)
      renderer.current.draw(viewRef.current)
    }
    const image = new Image()
    image.onload = () => {
      if (renderer.current) { renderer.current.setImage(image); renderer.current.draw(viewRef.current); return }
      const texture = document.createElement('canvas')
      texture.width = 2048
      texture.height = 1024
      const ctx = texture.getContext('2d')
      if (!ctx) return
      ctx.drawImage(image, 0, 0, 2048, 1024)
      setLand(ctx.getImageData(0, 0, 2048, 1024).data)
    }
    image.src = '/images/earth-blue-marble.jpg'
    return () => { image.onload = null; renderer.current?.destroy(); renderer.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])

  useEffect(() => {
    let cancelled = false
    buildCountryMask(locations).then(image => {
      if (cancelled || !image) return
      mask.current = image
      renderer.current?.setMask(image)
    }).catch(() => undefined)
    return () => { cancelled = true }
  }, [locations])

  // Admin map colours: Served countries → land colour, Selected → active colour.
  useEffect(() => { renderer.current?.setTints(palette.land, palette.active) }, [palette.land, palette.active])

  const activeIndex = selected ? locations.indexOf(selected) + 1 : -1
  const hoverIndex = hover ? hover.index + 1 : -1
  useEffect(() => { renderer.current?.setHighlight(hoverIndex, activeIndex) }, [hoverIndex, activeIndex])

  const project = useMemo(() => {
    const a = view.lng * rad, b = view.lat * rad
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    return (point: ReturnType<typeof surface>) => {
      const forward = sa * point.x + ca * point.z
      return { x: ca * point.x - sa * point.z, y: cb * point.y - sb * forward, z: sb * point.y + cb * forward }
    }
  }, [view])

  /** Which served country (index into locations) is under a pointer position, if any. */
  const pick = (clientX: number, clientY: number) => {
    const node = canvas.current
    if (!node) return -1
    const box = node.getBoundingClientRect()
    const radius = box.width / 2 * 0.98056
    const geo = unproject((clientX - box.left - box.width / 2) / radius, (box.top + box.height / 2 - clientY) / radius, viewRef.current)
    if (!geo) return -1
    const data = mask.current?.data
    if (data) {
      const tx = Math.min(MASK_W - 1, Math.max(0, Math.floor((geo.lng + 180) / 360 * MASK_W)))
      const ty = Math.min(MASK_H - 1, Math.max(0, Math.floor((90 - geo.lat) / 180 * MASK_H)))
      const id = data[(ty * MASK_W + tx) * 4] / MASK_STEP
      if (id > 0) return id - 1
    }
    // Small countries (Singapore, Rwanda) stay easy to hit via their marker position.
    let best = -1, bestDistance = 4
    locations.forEach((loc, index) => {
      if (loc.lat == null || loc.lng == null) return
      const distance = angularDistance(geo, { lat: loc.lat, lng: loc.lng })
      if (distance < bestDistance) { best = index; bestDistance = distance }
    })
    return best
  }

  useEffect(() => {
    if (renderer.current) { renderer.current.draw(view); return }
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 720, 720)
    const ocean = ctx.createRadialGradient(240, 175, 18, 360, 360, 355)
    ocean.addColorStop(0, '#2f6f9f')
    ocean.addColorStop(.72, '#174a72')
    ocean.addColorStop(1, '#0b2a45')
    ctx.fillStyle = ocean
    ctx.beginPath()
    ctx.arc(360, 360, 353, 0, 2 * Math.PI)
    ctx.fill()
    if (!land) return
    // Without WebGL: inverse orthographic projection on the CPU at lower resolution.
    const raster = document.createElement('canvas')
    raster.width = raster.height = 280
    const rasterContext = raster.getContext('2d')
    if (!rasterContext) return
    const frame = rasterContext.createImageData(280, 280)
    for (let py = 0; py < 280; py++) for (let px = 0; px < 280; px++) {
      const x = (px - 139.5) / 139, y = (139.5 - py) / 139
      const geo = unproject(x, y, view)
      if (!geo) continue
      const tx = Math.min(2047, Math.max(0, Math.floor((geo.lng + 180) / 360 * 2048)))
      const ty = Math.min(1023, Math.max(0, Math.floor((90 - geo.lat) / 180 * 1024)))
      const pixel = (ty * 2048 + tx) * 4
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
      const light = .7 + .5 * Math.max(0, -.3 * x + .3 * y + .85 * z)
      const index = (py * 280 + px) * 4
      frame.data[index] = Math.min(255, land[pixel] * light * 1.2)
      frame.data[index + 1] = Math.min(255, land[pixel + 1] * light * 1.2 + 12)
      frame.data[index + 2] = Math.min(255, land[pixel + 2] * light * 1.2 + 40)
      frame.data[index + 3] = 255
    }
    rasterContext.putImageData(frame, 0, 0)
    ctx.drawImage(raster, 7, 7, 706, 706)
  }, [land, view])

  return (
    <div className="globe-layout" data-open={Boolean(selected)}
      style={{ color: palette.ink, ['--globe-bg' as string]: palette.ocean, ['--globe-pin' as string]: palette.pin, ['--globe-active' as string]: palette.active }}>
      <div className="globe-stage">
        <div className="earth-orb relative mx-auto aspect-square w-[min(88%,30rem)]">
          <canvas ref={canvas} width={720} height={720} aria-label="Rotating globe. Select a highlighted country to see its programmes and partners." tabIndex={0}
            className="h-full w-full touch-none rounded-full"
            style={{ cursor: drag.current?.moved ? 'grabbing' : hover ? 'pointer' : 'grab' }}
            onKeyDown={e => {
              if (e.key === 'Escape') { onSelect(null); return }
              if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
              e.preventDefault()
              const v = viewRef.current
              commitView({ lng: v.lng + (e.key === 'ArrowRight' ? 12 : e.key === 'ArrowLeft' ? -12 : 0),
                lat: Math.max(-80, Math.min(80, v.lat + (e.key === 'ArrowUp' ? 12 : e.key === 'ArrowDown' ? -12 : 0))) })
            }}
            onPointerEnter={e => { if (e.pointerType === 'mouse') pointerInside.current = true }}
            onPointerLeave={() => { pointerInside.current = false; setHover(null) }}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              flight.current = null
              drag.current = { x: e.clientX, y: e.clientY, ...viewRef.current, moved: false }
            }}
            onPointerMove={e => {
              if (!e.isPrimary) return
              const current = drag.current
              if (current) {
                if (Math.hypot(e.clientX - current.x, e.clientY - current.y) > 4) current.moved = true
                if (current.moved) {
                  const delta = 140 / e.currentTarget.clientWidth
                  commitView({ lng: current.lng - (e.clientX - current.x) * delta,
                    lat: Math.max(-80, Math.min(80, current.lat + (e.clientY - current.y) * delta)) })
                  setHover(null)
                  return
                }
              }
              if (e.pointerType !== 'mouse') return
              const index = pick(e.clientX, e.clientY)
              const box = e.currentTarget.getBoundingClientRect()
              setHover(index >= 0 ? { index, x: e.clientX - box.left, y: e.clientY - box.top } : null)
            }}
            onPointerUp={e => {
              const current = drag.current
              drag.current = null
              if (!current || current.moved) return
              const index = pick(e.clientX, e.clientY)
              if (index >= 0) onSelect(locations[index].country === activeCountry ? null : locations[index].country)
            }}
            onLostPointerCapture={() => { drag.current = null }}
          />
          {locations.map(loc => {
            if (loc.lat == null || loc.lng == null) return null
            const point = project(surface(loc.lat, loc.lng))
            if (point.z < .08) return null
            const on = loc.country === activeCountry
            return <button key={loc.id} type="button" aria-label={`${loc.country}: show programmes and partners`} title={loc.country}
              aria-pressed={on} onClick={() => onSelect(on ? null : loc.country)}
              className="globe-pin" data-active={on}
              style={{ left: (50 + point.x * 49.03) + '%', top: (50 - point.y * 49.03) + '%', opacity: Math.min(1, point.z * 4) }}>
              <span />
            </button>
          })}
          {hover ? (
            <span className="globe-tooltip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
              {locations[hover.index]?.country}
              <small>{locations[hover.index]?.country === activeCountry ? 'Selected' : 'Click for details'}</small>
            </span>
          ) : null}
        </div>
        <div className="globe-controls">
          <span>Drag to turn the globe, or choose a highlighted country.</span>
          <button type="button" aria-pressed={!(autoSpin && !reduced)} disabled={reduced} onClick={() => setAutoSpin(value => !value)}>
            {autoSpin && !reduced ? 'Pause rotation' : 'Resume rotation'}
          </button>
          <button type="button" onClick={() => { onSelect(null); flight.current = { from: viewRef.current, to: initialView, start: performance.now() } }}>Reset view</button>
        </div>
        <p className="earth-credit text-center text-xs"><a href="https://svs.gsfc.nasa.gov/12564/" target="_blank" rel="noopener noreferrer">Earth imagery: NASA/GSFC · Reto Stöckli</a></p>
      </div>
      <div className="globe-detail" role="region" aria-live="polite" aria-label={selected ? `${selected.country} programmes and partners` : 'Country details'}>
        {selected ? (
          <NationPanel key={selected.id} selected={selected} onClear={() => onSelect(null)} />
        ) : (
          <div className="nation-panel nation-panel-empty">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-ink">{locations.length} countries</p>
            <p className="mt-2 font-display text-2xl text-teal-deep">Choose a highlighted country</p>
            <p className="mt-2 text-sm text-ink-muted">See the programmes active there and the partners we serve alongside.</p>
          </div>
        )}
      </div>
    </div>
  )
}
