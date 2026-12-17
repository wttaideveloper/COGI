/**
 * Donate page giving ideas (client review, 16 Dec 2026). The amounts are first suggestions for
 * the board demo; COGI will confirm the real figures in January, and only this file changes.
 */

/**
 * Impact calculator: how much of one training program a gift funds (client design, 17 Dec 2026).
 * All figures are estimates; edit them here to match COGI's real costs.
 */
export const IMPACT = {
  presets: [25, 50, 100, 250, 500, 1000],
  defaultAmount: 100,
  maxAmount: 100_000,
  participants: 30, // participants in one program
  patientsPerDay: 6, // new patients each participant engages per day
  daysPerWeek: 6,
  weeksPerMonth: 4,
  monthsPerYear: 12,
  note: 'Figures are estimates based on typical costs and may vary by location. Each gift is divided 50% to travel, 25% to facilitators’ remuneration, 12.5% to curriculum, and 12.5% to admin costs.',
  legs: [
    { name: 'Travel', share: 0.5, sub: 'Round-trip flight for one faculty member', cost: 1100 },
    { name: 'Facilitators’ remuneration', share: 0.25, sub: 'Facilitators for one program', cost: 300 },
    { name: 'Curriculum', share: 0.125, sub: 'Curriculum for one program', cost: 60 },
    { name: 'Admin costs', share: 0.125, sub: 'Administration for one program', cost: 100 },
  ],
}

export type Frequency = 'once' | 'monthly'

/** Cost of one full program (travel + facilitators + curriculum + admin). */
export const PROGRAM_COST = IMPACT.legs.reduce((sum, leg) => sum + leg.cost, 0)
/** New patients one trained participant engages in a year. */
export const PATIENTS_PER_PARTICIPANT = IMPACT.patientsPerDay * IMPACT.daysPerWeek * IMPACT.weeksPerMonth * IMPACT.monthsPerYear

/** What a gift funds; a monthly gift counts for a year (x12). */
export function giftImpact(amount: number, frequency: Frequency) {
  const total = frequency === 'monthly' ? amount * 12 : amount
  const programs = total / PROGRAM_COST
  const participants = Math.floor((total * IMPACT.participants) / PROGRAM_COST)
  return {
    total,
    programs,
    participants,
    patients: participants * PATIENTS_PER_PARTICIPANT,
    legs: IMPACT.legs.map(leg => {
      const given = total * leg.share
      return { ...leg, given, filled: Math.min(1, given / leg.cost) }
    }),
  }
}

/** The GiveLively link with the chosen amount and frequency added. */
export function giveLink(baseUrl: string, amount: number, frequency: Frequency) {
  try {
    const url = new URL(baseUrl)
    url.searchParams.set('amount', String(amount))
    url.searchParams.set('frequency', frequency)
    return url.href
  } catch {
    return baseUrl
  }
}

/** Travel With Us: how a gift travels. */
export const GIFT_JOURNEY = [
  { title: 'Faculty travel', body: 'Your gift pays for faculty to reach the training.' },
  { title: 'Training', body: 'Seminars and courses run where healthcare workers serve.' },
  { title: 'Healthcare workers equipped', body: 'Doctors, nurses and carers grow in faith and practice.' },
  { title: 'Kingdom impact', body: 'Patients, churches and communities see Christ’s care.' },
]
