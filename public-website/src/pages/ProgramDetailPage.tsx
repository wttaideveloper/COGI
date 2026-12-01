import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProgramBySlug, getPrograms } from '@/api/programs'
import { SEO } from '@/components/ui/SEO'
import { Skeleton, ErrorState } from '@/components/ui/Card'
import { ButtonLink } from '@/components/ui/Button'
import { programImage } from '@/lib/programImages'

const statusLabel = { development: 'Under development', placeholder: 'Coming soon' } as const

export function ProgramDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: program, isLoading, isError } = useQuery({
    queryKey: ['program', slug],
    queryFn: () => getProgramBySlug(slug!),
    enabled: !!slug,
  })
  const { data: programs } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })

  if (isLoading) return <div className="mx-auto max-w-6xl px-4 py-16"><Skeleton className="h-96" /></div>
  if (isError || !program) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <ErrorState message="Program not found." />
        <Link to="/programs" className="mt-4 inline-block text-teal-deep hover:text-accent-ink">← Back to Programs</Link>
      </div>
    )
  }

  const all = programs ?? []
  const position = all.findIndex(item => item.slug === program.slug)
  const others = all.filter(item => item.slug !== program.slug)
  const interestHref = `/get-involved?program=${program.slug}#form`

  return (
    <>
      <SEO title={program.title} description={program.summary} path={`/programs/${program.slug}`} />

      <header className="program-hero">
        <img src={programImage(program.slug, Math.max(0, position), program.imageUrl)} alt="" className="program-hero-image" />
        <div className="program-hero-inner">
          <Link to="/programs" className="program-hero-back">← All programmes</Link>
          {position >= 0 ? <p className="program-hero-kicker">Programme {String(position + 1).padStart(2, '0')}</p> : null}
          <h1 className="program-hero-title">{program.title}</h1>
          {program.summary ? <p className="program-hero-summary">{program.summary}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={interestHref} size="lg">Express interest</ButtonLink>
            {program.experiences.length ? <a href="#experiences" className="program-hero-link">See the learning experiences ↓</a> : null}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="program-overview">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-accent-ink">About this programme</p>
            <p className="program-overview-body">{program.description}</p>
          </div>
          <aside className="program-glance" aria-label="At a glance">
            <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-accent-ink">At a glance</h2>
            <dl>
              {program.audience ? <><dt>Who it is for</dt><dd>{program.audience}</dd></> : null}
              {program.highlights.length ? <><dt>Highlights</dt><dd><ul>{program.highlights.map(item => <li key={item}>{item}</li>)}</ul></dd></> : null}
            </dl>
            <ButtonLink to={interestHref} className="mt-6 w-full justify-center">Express interest</ButtonLink>
          </aside>
        </div>

        {program.experiences.length ? (
          <section id="experiences" className="mt-16 scroll-mt-28 md:mt-24">
            <h2 className="program-section-title">Learning experiences</h2>
            <ol className="program-journey">
              {program.experiences.map((exp, index) => (
                <li key={exp.id} className="program-step">
                  <span className="program-step-number" aria-hidden="true">{index + 1}</span>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-2xl font-semibold text-teal-deep">{exp.title}</h3>
                      {exp.status === 'development' || exp.status === 'placeholder' ? <span className="program-step-status">{statusLabel[exp.status]}</span> : null}
                    </div>
                    {exp.description ? <p className="mt-2 text-ink-muted">{exp.description}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {others.length ? (
          <section className="mt-16 md:mt-24" aria-labelledby="other-programmes">
            <h2 id="other-programmes" className="program-section-title">Explore other programmes</h2>
            <ul className="program-others">
              {others.map(item => (
                <li key={item.id}>
                  <Link to={`/programs/${item.slug}`} className="program-other">
                    <img src={programImage(item.slug, all.indexOf(item), item.imageUrl)} alt="" loading="lazy" />
                    <span>{item.title} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  )
}
