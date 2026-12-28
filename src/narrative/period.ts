import type { Analysis } from '../data/analyze'
import { compareAmounts, compareRecords, impliedCosts, isReliable, marginOf } from '../data/derive'
import { formatFy, formatMargin, formatPercent, formatShort } from '../data/format'
import { fundingOf, shareholdersOf } from '../data/funding'
import type { Change, YearRecord } from '../data/types'

/** The year on screen and the earlier year it is measured against. Both are chosen in the header. */
export interface Period {
  now: YearRecord
  before: YearRecord | null
}

export const defaultBefore = (years: YearRecord[], year: number): YearRecord | null => years.filter((record) => record.year < year && isReliable(record)).at(-1) ?? null

export function periodOf({ company: { years } }: Analysis, year: number | null, against: number | null): Period | null {
  const now = years.find((record) => record.year === year) ?? years.at(-1)
  if (!now) return null
  const chosen = years.find((record) => record.year === against && record.year < now.year)
  return { now, before: chosen ?? defaultBefore(years, now.year) }
}

export interface Badge {
  text: string
  tone: 'accent' | 'bad' | 'warn' | 'plain'
  /** The whole statement, for screen readers. */
  spoken: string
}

const against = ({ before }: Period): string => (before ? `against ${formatFy(before.year)}` : '')

function badgeOf(change: Change, period: Period, goodWhenUp = true): Badge | null {
  const base = against(period)
  if (change.kind === 'percent') {
    const text = `${change.ratio > 0 ? '+' : ''}${formatPercent(change.ratio)}`
    return { text, spoken: `${text} ${base}`, tone: change.ratio === 0 ? 'plain' : change.ratio > 0 === goodWhenUp ? 'accent' : 'bad' }
  }
  if (change.kind === 'described') return { text: change.text, spoken: `${change.text}, ${base}`, tone: change.direction === 'up' ? 'accent' : 'bad' }
  if (change.kind === 'withheld') return { text: 'Can’t compare', spoken: change.reason, tone: 'warn' }
  return null
}

export interface Kpi {
  label: string
  value: string
  loss: boolean
  badge: Badge | null
  note: string
}

const missingValue = 'Not reported'
const noteFor = (before: YearRecord | null, text: string | null): string => (before ? `${formatFy(before.year)}: ${text ?? missingValue}` : 'No earlier year to compare')
const doubtBadge = (record: YearRecord): Badge | null => (record.unitSuspicion ? { text: 'Unit in doubt', spoken: 'As filed. The unit looks wrong.', tone: 'warn' } : null)

export function amountKpi(period: Period, metric: 'revenue' | 'profit'): Kpi {
  const { now, before } = period
  const inr = now[metric]?.inr ?? null
  const loss = metric === 'profit' && inr !== null && inr < 0
  const was = before?.[metric]?.inr ?? null
  return {
    label: metric === 'revenue' ? 'Revenue' : loss ? 'Loss' : 'Profit',
    value: inr === null ? missingValue : formatShort(loss ? Math.abs(inr) : inr),
    loss,
    badge: doubtBadge(now) ?? (before ? badgeOf(compareRecords(now, before, metric).change, period) : null),
    note: noteFor(before, was === null ? null : formatShort(was)),
  }
}

export function costsKpi(period: Period): Kpi {
  const { now, before } = period
  const [costs, was] = [impliedCosts(now), before ? impliedCosts(before) : null]
  const compared = [now, before].every((record) => record && isReliable(record))
  return {
    label: 'Costs',
    value: costs === null ? missingValue : formatShort(costs),
    loss: false,
    badge: doubtBadge(now) ?? (compared ? badgeOf(compareAmounts(costs, was), period, false) : null),
    note: noteFor(before, was === null ? null : formatShort(was)),
  }
}

export function marginKpi({ now, before }: Period): Kpi {
  const [margin, was] = [marginOf(now), before ? marginOf(before) : null]
  const points = margin === null || was === null ? null : (margin - was) * 100
  const text = points === null ? '' : `${points > 0 ? '+' : points < 0 ? '−' : ''}${Math.abs(points).toFixed(1)} pts`
  return {
    label: 'Profit margin',
    value: margin === null ? missingValue : formatMargin(margin),
    loss: margin !== null && margin < 0,
    badge: points === null ? null : { text, spoken: `${text}: percentage points`, tone: points < 0 ? 'bad' : 'accent' },
    note: noteFor(before, was === null ? null : formatMargin(was)),
  }
}

export function fundingKpi({ company }: Analysis): Kpi {
  const { paidIn, borrowed, raised, entries } = fundingOf(company)
  return {
    label: 'Money raised',
    value: raised > 0 ? formatShort(raised) : missingValue,
    loss: false,
    badge: entries.some((entry) => entry.dateInDoubt) ? { text: 'Check', spoken: 'The loan dates do not add up', tone: 'warn' } : null,
    note: raised > 0 ? [paidIn > 0 && 'Shares', borrowed > 0 && 'loan'].filter(Boolean).join(' and ') : 'No share or loan filings',
  }
}

export function shareholdersKpi({ company }: Analysis): Kpi {
  const counts = shareholdersOf(company)
  const [last, previous] = [counts.at(-1), counts.at(-2)]
  return {
    label: 'Shareholders',
    value: last ? String(last.count) : missingValue,
    loss: false,
    badge: last ? { text: `As of ${formatFy(last.year)}`, spoken: `From the ${formatFy(last.year)} annual return`, tone: 'plain' } : null,
    note: previous ? `${formatFy(previous.year)}: ${previous.count}` : last ? 'One annual return on file' : 'No annual returns',
  }
}

export interface Signal {
  title: string
  detail: string
  kind: 'Opportunity' | 'Strength' | 'Watch' | 'Check'
  href: string
}

/** What the figures point to, by fixed rules. Each one restates a calculation; none is a prediction. */
export function buildSignals(period: Period): Signal[] {
  const { now, before } = period
  if (!before || !isReliable(now) || !isReliable(before)) return []
  const [sales, profit] = (['revenue', 'profit'] as const).map((metric) => compareRecords(now, before, metric).change)
  const [margin, was] = [marginOf(now), marginOf(before)]
  const base = formatFy(before.year)
  const signals: Signal[] = []
  if (sales?.kind === 'percent' && profit?.kind === 'percent') {
    const faster = profit.ratio > sales.ratio
    signals.push({
      title: faster ? 'Profit is growing faster than revenue' : 'Profit is growing slower than revenue',
      detail: `Profit ${profit.ratio < 0 ? 'fell' : 'rose'} ${formatPercent(Math.abs(profit.ratio))} and revenue ${sales.ratio < 0 ? 'fell' : 'rose'} ${formatPercent(Math.abs(sales.ratio))} since ${base}`,
      kind: faster ? 'Opportunity' : 'Watch',
      href: '/revenue',
    })
  } else if (profit?.kind === 'described') signals.push({ title: profit.text, detail: `${formatFy(now.year)} against ${base}`, kind: profit.direction === 'up' ? 'Strength' : 'Watch', href: '/revenue' })
  if (margin !== null && was !== null && margin !== was)
    signals.push({ title: margin > was ? 'Keeping more of each sale' : 'Keeping less of each sale', detail: `Margin went from ${formatMargin(was)} to ${formatMargin(margin)}`, kind: margin > was ? 'Strength' : 'Watch', href: '/revenue' })
  return signals
}


