import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getPrograms } from '@/api/programs'
import { SEO } from '@/components/ui/SEO'
import { PageHero, Skeleton } from '@/components/ui/Card'
import { ButtonLink } from '@/components/ui/Button'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import { programImage } from '@/lib/programImages'

export function ProgramsPage() {
  const { data: programs, isLoading } = useQuery({ queryKey: ['programs'], queryFn: getPrograms })
  const { copy } = useSiteConfig()
  const page = copy.programs
  const list = programs ?? []
  // A programme in development, edited under Website copy → Programs; leave the title empty to hide it.
  const upcomingTitle = page.upcomingTitle?.trim() || ''
  const showUpcoming = Boolean(upcomingTitle) && !list.some(program => program.title.toLowerCase() === upcomingTitle.toLowerCase())

  return (
    <>
      <SEO title={page.heroTitle} description={page.heroSubtitle} path="/programs" />
      <PageHero title={page.heroTitle} subtitle={page.heroSubtitle} imageUrl={page.imageUrl} />
      <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
        {isLoading ? (
          <div className="space-y-10">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-80" />)}</div>
        ) : (
          <>
            <nav className="program-index" aria-label="Programmes on this page">
              {list.map((program, index) => (
                <a key={program.id} href={`#program-${program.slug}`}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{program.title}</a>
              ))}
              {showUpcoming ? <a href="#program-upcoming"><span aria-hidden="true">{String(list.length + 1).padStart(2, '0')}</span>{upcomingTitle}</a> : null}
            </nav>

            <div className="program-features">
              {list.map((program, index) => (
                <article key={program.id} id={`program-${program.slug}`} className="program-feature">
                  <Link to={`/programs/${program.slug}`} className="program-feature-media" tabIndex={-1} aria-hidden="true">
                    <img src={programImage(program.slug, index, program.imageUrl)} alt="" loading="lazy" />
                    <span className="program-feature-number">{String(index + 1).padStart(2, '0')}</span>
                  </Link>
                  <div className="program-feature-copy">
                    {program.area && program.area !== program.title ? <p className="text-xs font-bold uppercase tracking-[0.24em] text-accent-ink">{program.area}</p> : null}
                    <h2 className="program-feature-title">
                      <Link to={`/programs/${program.slug}`}>{program.title}</Link>
                    </h2>
                    <p className="mt-4 text-lg leading-relaxed text-ink-muted">{program.summary}</p>
                    {program.experiences.length ? (
                      <ul className="program-experiences">
                        {program.experiences.map((exp) => (
                          <li key={exp.id}>
                            {exp.title}
                            {exp.status === 'development' && <span> · under development</span>}
                            {exp.status === 'placeholder' && <span> · coming soon</span>}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-8 flex flex-wrap gap-3">
                      {/* Learn more opens this programme's own page: /programs/{slug}. Express interest goes to the Get Involved form. */}
                      <ButtonLink to={`/programs/${program.slug}`}>{page.learnMore}</ButtonLink>
                      <ButtonLink to="/get-involved" variant="outline">{page.expressInterest}</ButtonLink>
                    </div>
                  </div>
                </article>
              ))}

              {showUpcoming ? (
                <article id="program-upcoming" className="program-upcoming">
                  <span className="program-feature-number" aria-hidden="true">{String(list.length + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-accent-ink">In development</p>
                    <h2 className="program-feature-title">{upcomingTitle}</h2>
                    {page.upcomingBody ? <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-muted">{page.upcomingBody}</p> : null}
                  </div>
                  <ButtonLink to="/get-involved" variant="outline">{page.expressInterest}</ButtonLink>
                </article>
              ) : null}
            </div>
          </>
        )}
      </div>
    </>
  )
}
