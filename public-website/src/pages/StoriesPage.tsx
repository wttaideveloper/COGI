import { MediaPreview } from '@/components/ui/MediaPreview'
import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import type { Story } from '@/types'
import { useQuery } from '@tanstack/react-query'
import { getStories } from '@/api/stories'
import { getPrograms } from '@/api/programs'
import { SEO } from '@/components/ui/SEO'
import { PageHero, Card } from '@/components/ui/Card'
import { useSiteConfig } from '@/contexts/SiteConfigContext'

function WrittenStory({ story, open, onToggle }: { story: Story; open: boolean; onToggle: () => void }) {
  const full = story.content && story.content !== story.summary ? story.content : ''
  const panelId = `story-${story.slug}-full`
  return (
    <article id={story.slug} tabIndex={-1} className="written-story" data-open={open}>
      {story.imageUrl ? <img src={story.imageUrl} alt="" loading="lazy" className="written-story-image" /> : null}
      <div>
        <p className="text-sm text-accent-ink">{[story.country, story.program].filter(Boolean).join(' · ')}</p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-teal-deep">{story.title}</h3>
        {story.summary ? <p className="mt-3 text-lg leading-relaxed text-ink-muted">{story.summary}</p> : null}
        {full ? (
          <>
            <div id={panelId} hidden={!open} className="written-story-full">
              {full.includes('<') ? <div className="[&_p]:mb-4" dangerouslySetInnerHTML={{ __html: full }} /> : <p>{full}</p>}
            </div>
            <button type="button" className="written-story-toggle" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
              {open ? 'Show less ↑' : 'Read more ↓'}
            </button>
          </>
        ) : null}
      </div>
    </article>
  )
}

export function StoriesPage() {
  const { data: stories } = useQuery({ queryKey: ['stories'], queryFn: getStories })
  const { data: programs } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })
  const [params, setParams] = useSearchParams()
  const typeFilter = params.get('type') || ''
  const [countryFilter, setCountryFilter] = useState('')
  const [programFilter, setProgramFilter] = useState('')
  const { copy } = useSiteConfig()
  const page = copy.storiesPage

  const { hash } = useLocation()
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  // A link to /resources/stories#slug opens that story in place.
  useEffect(() => {
    const slug = decodeURIComponent(hash.slice(1))
    if (!slug || !stories?.some(story => story.slug === slug)) return
    setOpenSlug(slug)
    const timer = window.setTimeout(() => {
      const node = document.getElementById(slug)
      node?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      node?.focus({ preventScroll: true })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [hash, stories])

  const countries = [...new Set(stories?.map((s) => s.country) ?? [])]
  const filtered = stories?.filter((s) => {
    if (typeFilter && s.type !== typeFilter) return false
    if (countryFilter && s.country !== countryFilter) return false
    if (programFilter && s.program !== programFilter) return false
    return true
  })

  const videoStories = (filtered ?? []).filter(story => story.type === 'video')
  const writtenStories = (filtered ?? []).filter(story => story.type !== 'video')

  return (
    <>
      <SEO title={page.heroTitle} path="/resources/stories" />
      <PageHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm">Format<select value={typeFilter} onChange={e => setParams(e.target.value ? { type: e.target.value } : {})} className="rounded-md border border-mist-dark px-3 py-2"><option value="">All stories</option><option value="video">Watch stories</option><option value="written">Read stories</option></select></label>
          <label className="flex items-center gap-2 text-sm">
            Country:
            <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className="rounded-md border border-mist-dark px-3 py-2">
              <option value="">All</option>
              {countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            Program:
            <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)} className="rounded-md border border-mist-dark px-3 py-2">
              <option value="">All</option>
              {programs?.map((p) => <option key={p.id} value={p.title}>{p.title}</option>)}
            </select>
          </label>
        </div>
        {filtered?.length === 0 && <p role="status">No stories match these filters.</p>}
        {videoStories.length ? (
          <section aria-labelledby="video-stories">
            <h2 id="video-stories" className="mb-6 font-display text-3xl text-teal-deep">Watch</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {videoStories.map((story) => (
                <Card key={story.id} as="article" className="overflow-hidden p-0">
                  {story.type === 'video' && story.videoUrl ? (
                    <MediaPreview video src={story.videoUrl} poster={story.imageUrl} alt={story.title} className="relative h-56 w-full overflow-hidden bg-black" />
                  ) : story.imageUrl ? (
                    <MediaPreview src={story.imageUrl} alt={story.title} className="h-56 w-full object-cover" />
                  ) : null}
                  <div className="p-6">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-teal-deep/10 px-3 py-1 text-xs font-semibold text-teal-deep">{story.type}</span>
                    <span className="text-xs text-ink-muted">{story.country} · {story.program}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl text-teal-deep">
                    <Link to={`/resources/stories/${story.slug}`} className="hover:text-accent-ink">{story.title}</Link>
                  </h3>
                  {story.summary ? (
                    <blockquote className="mt-3 font-display text-lg italic text-teal-deep">“{story.summary}”</blockquote>
                  ) : (
                    <p className="mt-2 text-ink-muted">{story.summary}</p>
                  )}
                  <Link to={`/resources/stories/${story.slug}`} className="mt-4 inline-block text-sm font-semibold text-teal-mid hover:text-accent-ink">
                    {story.type === 'video' ? 'Watch story →' : 'Read story →'}
                  </Link>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ) : null}
        {writtenStories.length ? (
          <section aria-labelledby="written-stories" className={videoStories.length ? 'mt-16' : undefined}>
            <h2 id="written-stories" className="mb-6 font-display text-3xl text-teal-deep">Read</h2>
            <div className="written-story-list">
              {writtenStories.map(story => (
                <WrittenStory key={story.id} story={story} open={openSlug === story.slug} onToggle={() => setOpenSlug(current => current === story.slug ? null : story.slug)} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  )
}
