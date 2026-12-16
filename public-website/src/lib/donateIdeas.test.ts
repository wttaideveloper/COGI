import { expect, it } from 'vitest'
import { giftBreakdown } from './donateIdeas'

it('splits a gift into what it covers, largest first', () => {
  expect(giftBreakdown(320)).toEqual([
    { count: 1, label: 'day of local travel for a training team' },
    { count: 1, label: 'training workbook set for a participant' },
    { count: 1, label: 'day of meals for a faculty member' },
    { count: 1, label: 'coffee for a faculty member' },
  ])
  expect(giftBreakdown(10)).toEqual([{ count: 2, label: 'coffees for a faculty member' }])
  expect(giftBreakdown(0)).toEqual([])
})
