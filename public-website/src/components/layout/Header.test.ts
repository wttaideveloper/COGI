import { expect, it } from 'vitest'
import { isMenuOnly, resolveNavHref, uniqueHeaderNav, withGetInvolvedMenu } from './Header'
import { GIVELIVELY_URL, giveHref } from '@/lib/giving'

it('keeps one home entry and reserves Donate for the CTA', () => {
  const items = uniqueHeaderNav([
    { id: 'home', label: 'Home', href: '/' },
    { id: 'give', label: 'Donate', href: '/donate/' },
    { id: 'contact', label: 'Contact Us', href: '/contact-us' },
    { id: 'duplicate', label: 'Contact', href: '/contact' },
  ], '/donate')
  expect(items.map(item => resolveNavHref(item))).toEqual(['/', '/contact'])
})

it('keeps the overview link within an About dropdown', () => {
  const children = [{ id: 'overview', label: 'Overview', href: '/about' }]
  expect(uniqueHeaderNav([{ id: 'about', label: 'About', href: '/about', children }], '/donate')[1].children).toEqual(children)
})

it('turns Get Involved into a Partner menu with Donate / Join the Movement dropdown and folds in a top-level Donate link', () => {
  const items = withGetInvolvedMenu([
    { id: 'about', label: 'About Us', href: '/about' },
    { id: 'e', label: 'Get Involved', href: '/get-involved' },
    { id: 'f', label: 'Donate', href: '/donate' },
  ])
  expect(items.map(item => item.label)).toEqual(['About Us', 'Partner'])
  expect(isMenuOnly(items[1])).toBe(true)
  expect(items[1].children?.map(child => [child.label, child.href])).toEqual([['Donate', '/donate'], ['Join the Movement', '/get-involved']])
  const nav = uniqueHeaderNav(items, giveHref('/donate'))
  expect(nav[2].children?.map(child => child.href)).toEqual(['/donate', '/get-involved'])
})

it('sends Give now buttons to GiveLively', () => {
  expect(giveHref('/donate')).toBe(GIVELIVELY_URL)
  expect(giveHref('')).toBe(GIVELIVELY_URL)
  expect(giveHref('/donate', 'https://example.org/give')).toBe('https://example.org/give')
  expect(giveHref('/get-involved')).toBe('/get-involved')
})
