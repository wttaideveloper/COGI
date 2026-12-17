import { expect, it } from 'vitest'
import { PATIENTS_PER_PARTICIPANT, PROGRAM_COST, giftImpact, giveLink } from './donateIdeas'

it('works out how much of one program a gift funds', () => {
  expect(PROGRAM_COST).toBe(1560)
  expect(PATIENTS_PER_PARTICIPANT).toBe(1728)
  const once = giftImpact(780, 'once')
  expect(once.programs).toBeCloseTo(0.5)
  expect(once.participants).toBe(15)
  expect(once.patients).toBe(15 * 1728)
  expect(once.legs[0]).toMatchObject({ name: 'Travel', given: 390 })
  // A monthly gift counts for a year.
  expect(giftImpact(130, 'monthly').total).toBe(1560)
  expect(giftImpact(130, 'monthly').programs).toBeCloseTo(1)
})

it('adds the amount and frequency to the GiveLively link', () => {
  expect(giveLink('https://secure.givelively.org/donate/x', 50, 'monthly')).toBe('https://secure.givelively.org/donate/x?amount=50&frequency=monthly')
})
