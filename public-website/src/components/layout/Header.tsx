import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import type { ComponentProps } from 'react'
import { clsx } from 'clsx'
import { ButtonLink } from '@/components/ui/Button'
import { useSiteConfig } from '@/contexts/SiteConfigContext'
import type { PublicCustomPage, SiteNavItem } from '@/lib/siteConfig'
import { isLightColor } from '@/lib/utils'
import { giveHref } from '@/lib/giving'

const fallbackNav: SiteNavItem[] = [
  {
    id: 'about',
    label: 'About',
    href: '/about',
    children: [
      { id: 'a1', label: 'Vision & Mission', href: '/about' },
      { id: 'a2', label: 'Our Story', href: '/about/our-story' },
      { id: 'a3', label: 'Board Members', href: '/about/board' },
      { id: 'a4', label: 'Global Team', href: '/about/global-team' },
      { id: 'a5', label: 'Our Beliefs', href: '/about/beliefs' },
      { id: 'a6', label: 'Our Partners', href: '/about/partners' },
    ],
  },
  { id: 'programs', label: 'Programs', href: '/programs' },
  { id: 'resources', label: 'Resources', href: '/resources' },
  { id: 'events', label: 'Events', href: '/events' },
  { id: 'involved', label: 'Partner', href: '#get-involved', children: [
    { id: 'involved-donate', label: 'Donate', href: '/donate' },
    { id: 'involved-join', label: 'Join the Movement', href: '/get-involved' },
  ] },
  { id: 'contact', label: 'Contact', href: '/contact' },
]

const LABEL_HREF: Record<string, string> = {
  contact: '/contact',
  'contact us': '/contact',
  donate: '/donate',
  about: '/about',
  'about us': '/about',
  programs: '/programs',
  resources: '/resources',
  events: '/events',
  'get involved': '/get-involved',
  volunteer: '/get-involved',
  'join us': '/get-involved',
  privacy: '/privacy-policy',
  'privacy policy': '/privacy-policy',
}

const PATH_ALIASES: Record<string, string> = {
  '/contact-us': '/contact',
  '/privacy': '/privacy-policy',
  '/privacy-policy': '/privacy-policy',
  '/terms': '/terms-of-use',
  '/terms-of-use': '/terms-of-use',
  '/cookies': '/cookie-notice',
  '/cookie-notice': '/cookie-notice',
  '/accessibility': '/accessibility',
  // Where We Serve now lives only on the homepage globe.
  '/about#map': '/#map',
}

export function resolveNavHref(item: { href?: string; label: string }): string {
  const raw = (item.href || '').trim()
  let path = '/'
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('mailto:')) return raw
  if (raw.startsWith('/')) path = raw
  else if (raw.startsWith('#')) return raw
  else if (raw) path = `/${raw.replace(/^\/+/, '')}`
  else path = LABEL_HREF[item.label.trim().toLowerCase()] || '/'
  return PATH_ALIASES[path.toLowerCase()] || path
}

function flattenHrefs(items: SiteNavItem[]): Set<string> {
  const hrefs = new Set<string>()
  for (const item of items) {
    hrefs.add(resolveNavHref(item))
    for (const child of item.children || []) hrefs.add(resolveNavHref(child))
  }
  return hrefs
}

export function mergeCustomPageNav(items: SiteNavItem[], pages: PublicCustomPage[] | undefined, where: 'header' | 'footer'): SiteNavItem[] {
  const extras = (pages || [])
    .filter((page) => page.status === 'published' && page.pageType !== 'link')
    .filter((page) => (where === 'header' ? page.showInHeader !== false : Boolean(page.showInFooter)))
    .map((page) => ({
      id: `custom-${page.slug}`,
      label: page.title,
      href: `/${String(page.slug || '').replace(/^\/+/, '')}`,
      visible: true,
    }))
  const existing = flattenHrefs(items)
  return [
    ...items,
    ...extras.filter((item) => item.href && item.href !== '/' && !existing.has(item.href)),
  ]
}

const canonicalPath = (href: string) => href.replace(/\/+$/, '') || '/'

/** A dropdown parent whose link is just "#…" opens its menu instead of going to a page. */
export function isMenuOnly(item: SiteNavItem): boolean {
  return Boolean(item.children?.some(child => child.visible !== false)) && (item.href || '').trim().startsWith('#')
}

/**
 * The "Partner" menu (was Get Involved; review, 16 Dec 2026) is a dropdown: "Donate" goes to
 * the /donate page and "Join the Movement" to /get-involved. A top-level Donate link folds into it.
 * Children set in the admin are kept; the defaults apply only when it has none.
 */
export function withGetInvolvedMenu(items: SiteNavItem[]): SiteNavItem[] {
  const index = items.findIndex(item => /^(get involved|partner)$/i.test(item.label.trim()) || canonicalPath(resolveNavHref(item)) === '/get-involved')
  if (index < 0) return items
  const involved = items[index]
  const children = involved.children?.some(child => child.visible !== false) ? involved.children : [
    { id: `${involved.id}-donate`, label: 'Donate', href: '/donate', visible: true },
    { id: `${involved.id}-join`, label: 'Join the Movement', href: '/get-involved', visible: true },
  ]
  return items.flatMap((item, i) => {
    if (i === index) return [{ ...involved, label: 'Partner', href: '#get-involved', children }]
    return canonicalPath(resolveNavHref(item)) === '/donate' && !item.children?.length ? [] : [item]
  })
}

/**
 * Links to a section of a page (e.g. /#map, /#upcoming-events) never show as the current
 * page, so they don't light up together with Home or Vision & Mission.
 */
function SiteNavLink({ to, className, ...rest }: Omit<ComponentProps<typeof NavLink>, 'className' | 'to'> & { to: string; className?: string | ((state: { isActive: boolean }) => string) }) {
  if (to.includes('#')) {
    const resolved = typeof className === 'function' ? className({ isActive: false }) : className
    return <Link to={to} className={resolved} {...(rest as Omit<ComponentProps<typeof Link>, 'to'>)} />
  }
  return <NavLink to={to} className={className as ComponentProps<typeof NavLink>['className']} {...rest} />
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.18em]',
    isActive ? 'bg-mist-dark text-current' : 'text-current hover:bg-mist-dark',
  )

export function uniqueHeaderNav(items: SiteNavItem[], ctaHref: string): SiteNavItem[] {
  const canonical = canonicalPath
  const seen = new Set(['/', canonical(ctaHref)])
  const filter = (entries: SiteNavItem[]): SiteNavItem[] => entries.flatMap(item => {
    const href = canonical(resolveNavHref(item))
    if (item.visible === false || seen.has(href)) return []
    seen.add(href)
    return [{ ...item, children: item.children?.filter(child => child.visible !== false && canonical(resolveNavHref(child)) !== canonical(ctaHref)) }]
  })
  return [{ id: 'site-home', label: 'Home', href: '/' }, ...filter(items)]
}

export function Header() {
  const { header, headerNav, customPages, updatedAt, copy } = useSiteConfig()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const configuredItems = mergeCustomPageNav(
    (headerNav.length || updatedAt ? headerNav : fallbackNav).filter((item) => item.visible !== false),
    customPages,
    'header',
  )
  // "Give now" goes straight to GiveLively, like the current coginternational.org site.
  const ctaHref = giveHref(resolveNavHref({ href: header.ctaLink || '/donate', label: header.ctaText || 'Donate' }), copy.donate?.giveUrl)
  const items = uniqueHeaderNav(withGetInvolvedMenu(configuredItems), ctaHref)
  const [loginNote, setLoginNote] = useState(false)
  useEffect(() => {
    if (!loginNote) return
    const timer = window.setTimeout(() => setLoginNote(false), 3500)
    return () => window.clearTimeout(timer)
  }, [loginNote])
  const loginButton = (className: string) => header.loginUrl ? (
    <a href={header.loginUrl} className={className}>{header.loginLabel || 'Login'}</a>
  ) : (
    <span className="relative inline-flex">
      <button type="button" className={className} aria-describedby={loginNote ? 'login-note' : undefined} onClick={() => setLoginNote(true)}>
        {header.loginLabel || 'Login'}
      </button>
      {loginNote ? (
        <span id="login-note" role="status" className="login-note">Facilitator, trainer and partner login is coming soon.</span>
      ) : null}
    </span>
  )
  const { pathname, key } = useLocation()
  useEffect(() => { setMobileOpen(false); setOpenId(null) }, [key])
  useEffect(() => {
    if (!mobileOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileOpen(false); toggle.current?.focus() }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [mobileOpen])
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const update = () => setAtTop(window.scrollY < 32)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const sticky = header.sticky === true
  const light = isLightColor(header.backgroundColor || '#FFFFFF')

  return (
    <header data-sticky={sticky} data-scrolled={!atTop} data-home-cover={pathname === "/" && atTop && !mobileOpen}
      className={clsx('z-40 border-b', light ? 'border-mist-dark shadow-sm' : 'border-white/15', sticky ? 'sticky top-0' : 'relative')}
      style={{ backgroundColor: header.backgroundColor || '#FFFFFF', color: header.textColor || '#1F2937' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Companions of Grace International — Home">
          {header.logoUrl ? (
            <img
              src={header.logoUrl}
              alt={header.logoAlt || 'Companions of Grace International'}
              className="site-header-logo max-w-[min(220px,60vw)] object-contain sm:max-w-[240px] lg:max-w-[280px]"
              style={{ height: header.logoHeight || 48, maxHeight: header.logoHeight || 48 }}
            />
          ) : (
            <span className="flex flex-col text-current">
              <span className="font-display text-xl font-bold leading-tight md:text-2xl">Companions of Grace</span>
              <span className="text-xs font-semibold uppercase tracking-[0.38em] opacity-80">International</span>
            </span>
          )}
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {items.map((item) => {
            const href = resolveNavHref(item)
            const children = (item.children || []).filter((child) => child.visible !== false)
            if (children.length) {
              const open = openId === item.id
              return (
                <div
                  key={item.id}
                  className="relative flex items-center"
                  onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenId(null) }}
                  onKeyDown={event => {
                    if (event.key === 'Escape') { setOpenId(null); event.currentTarget.querySelector('button')?.focus() }
                  }}
                  onMouseEnter={() => setOpenId(item.id)}
                  onMouseLeave={() => setOpenId(null)}
                >
                  {isMenuOnly(item) ? (
                    <button type="button" className="flex items-center gap-1 rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-current hover:bg-mist-dark" aria-expanded={open} aria-haspopup="true" onClick={() => setOpenId(open ? null : item.id)}>
                      {item.label}
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                      </svg>
                    </button>
                  ) : (<>
                  <SiteNavLink
                    to={href}
                    className="flex items-center gap-1 rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-current"
                    onClick={() => setOpenId(null)}
                  >
                    {item.label}
                  </SiteNavLink>
                  <button type="button" className="nav-disclosure p-1" aria-label={`Show ${item.label} links`} aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)}>
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    </svg>
                  </button>
                  </>)}
                  {open ? (
                    <ul className="absolute left-0 top-full min-w-[200px] rounded-lg border border-mist-dark bg-white py-2 shadow-lg">
                      {children.map((child) => (
                        <li key={child.id}>
                          <SiteNavLink
                            to={resolveNavHref(child)}
                            className="block px-4 py-2 text-sm text-ink hover:bg-mist"
                            onClick={() => setOpenId(null)}
                          >
                            {child.label}
                          </SiteNavLink>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              )
            }
            return (
              <SiteNavLink key={item.id} to={href} className={navLinkClass}>
                {item.label}
              </SiteNavLink>
            )
          })}

          <Link to="/search" className="rounded-md p-2 text-current" aria-label="Search site">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" />
              <path d="M14 14l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>

          <ButtonLink
            to={ctaHref}
            size="sm"
            className="rounded-sm uppercase tracking-[0.2em]"
          >
            {header.ctaText || 'Donate'}
          </ButtonLink>
          {loginButton('site-login ml-1 rounded-sm border-2 border-current px-4 py-[0.4rem] text-sm font-semibold uppercase tracking-[0.2em] text-current hover:bg-mist-dark')}
        </nav>

        <button
          type="button"
          className="shrink-0 rounded-md p-2 text-current lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          ref={toggle}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen ? (
        <nav id="mobile-menu" className="border-t border-current/10 bg-inherit px-4 py-4 lg:hidden" aria-label="Mobile navigation">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.id}>
                {isMenuOnly(item) ? (
                  <span className="block px-3 pb-1 pt-3 text-[0.7rem] font-bold uppercase tracking-[0.22em] opacity-70">{item.label}</span>
                ) : (
                  <SiteNavLink to={resolveNavHref(item)} className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    {item.label}
                  </SiteNavLink>
                )}
                {(item.children || []).filter((c) => c.visible !== false).map((child) => (
                  <SiteNavLink key={child.id} to={resolveNavHref(child)} className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    {child.label}
                  </SiteNavLink>
                ))}
              </li>
            ))}
            <li><SiteNavLink to="/search" className={navLinkClass}>Search</SiteNavLink></li>
            <li className="pt-2">
              <ButtonLink
                to={ctaHref}
                className="w-full"
                onClick={() => setMobileOpen(false)}
              >
                {header.ctaText || 'Donate'}
              </ButtonLink>
            </li>
            <li className="pt-2">{loginButton('site-login w-full rounded-md border-2 border-current px-6 py-3 text-center font-semibold uppercase tracking-[0.2em] text-current')}</li>
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
