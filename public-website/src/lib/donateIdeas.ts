/**
 * Donate page giving ideas (client review, 16 Dec 2026). The amounts are first suggestions for
 * the board demo; COGI will confirm the real figures in January, and only this file changes.
 */

export type GiftIdea = {
  id: string
  icon: 'coffee' | 'meal' | 'heart' | 'plane'
  title: string
  amount: number
  monthly?: boolean
  body: string
}

/** Small gifts: simple amounts toward faculty travel and training. */
export const SMALL_GIFTS: GiftIdea[] = [
  { id: 'coffee', icon: 'coffee', title: 'Buy a Coffee', amount: 5, body: 'Keep a faculty member going on a long training day.' },
  { id: 'meal', icon: 'meal', title: 'Share a Meal a Day', amount: 15, body: 'Feed a faculty member for a day on the road.' },
  { id: 'monthly', icon: 'heart', title: 'Monthly Companion', amount: 25, monthly: true, body: 'A small gift every month that keeps training moving all year.' },
]

/** Send a Faculty: one trip to a place where COGI training is happening. */
export const SEND_A_FACULTY = { amount: 1500, title: 'Send a Faculty', body: 'Cover one faculty member’s travel to a training location, so healthcare workers there can be trained, encouraged and equipped.' }

/** The giving calculator: what a gift of a given size can cover, largest first. */
export const GIFT_UNITS = [
  { amount: 1500, single: 'faculty trip to a training location', plural: 'faculty trips to training locations' },
  { amount: 250, single: 'day of local travel for a training team', plural: 'days of local travel for a training team' },
  { amount: 50, single: 'training workbook set for a participant', plural: 'training workbook sets for participants' },
  { amount: 15, single: 'day of meals for a faculty member', plural: 'days of meals for a faculty member' },
  { amount: 5, single: 'coffee for a faculty member', plural: 'coffees for a faculty member' },
] as const

export const PRESET_AMOUNTS = [25, 50, 100, 250, 500, 1500]

/** Splits an amount into what it covers, e.g. 320 → 1 day of travel, 1 workbook set, 1 day of meals, 1 coffee. */
export function giftBreakdown(amount: number) {
  let left = Math.max(0, Math.floor(amount))
  const parts: Array<{ count: number; label: string }> = []
  for (const unit of GIFT_UNITS) {
    const count = Math.floor(left / unit.amount)
    if (!count) continue
    parts.push({ count, label: count === 1 ? unit.single : unit.plural })
    left -= count * unit.amount
  }
  return parts
}

/** Travel With Us: how a gift travels. */
export const GIFT_JOURNEY = [
  { title: 'Faculty travel', body: 'Your gift pays for faculty to reach the training.' },
  { title: 'Training', body: 'Seminars and courses run where healthcare workers serve.' },
  { title: 'Healthcare workers equipped', body: 'Doctors, nurses and carers grow in faith and practice.' },
  { title: 'Kingdom impact', body: 'Patients, churches and communities see Christ’s care.' },
]
