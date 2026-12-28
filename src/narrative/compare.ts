import type { Analysis } from '../data/analyze'
import { compareAmounts, impliedCosts, marginOf } from '../data/derive'
import { formatPercent } from '../data/format'
import type { Change, YearRecord } from '../data/types'
import { shortYear } from './plain'

export interface CompareRow {
  name: 'Revenue' | 'Costs' | 'Profit'
  first: number | null
  second: number | null
  /** From the earlier year to the later one, or why it cannot be said. */
  change: string
}

export interface YearComparison {
  /** Always the earlier year first. */
  first: YearRecord
  second: YearRecord
  verdict: string
  /** True when the figures should not be compared. */
  caution: boolean
  rows: CompareRow[]
  margins: [number | null, number | null]
}

function changeText(change: Change): string {
  if (change.kind === 'percent') return change.ratio === 0 ? 'No change' : `${formatPercent(Math.abs(change.ratio))} ${change.ratio > 0 ? 'more' : 'less'}`
  if (change.kind === 'described') return change.text
  return change.kind === 'none' ? 'Can’t compare' : change.reason
}

const half = (change: Change, noun: string): string | null =>
  change.kind !== 'percent' ? null : change.ratio === 0 ? `the same ${noun}` : `${formatPercent(Math.abs(change.ratio))} ${change.ratio > 0 ? 'more' : 'less'} ${noun}`

function verdictOf(first: YearRecord, second: YearRecord, sales: Change, profit: Change): string {
  const [a, b] = [shortYear(first.label), shortYear(second.label)]
  const absent = [first, second].filter((record) => !record.revenue && !record.profit)
  if (absent.length > 0) return `We can’t compare these years: ${absent.map((record) => shortYear(record.label)).join(' and ')} is not reported.`
  const doubt = [first, second].find((record) => record.unitSuspicion)
  if (doubt) return `Don’t compare these yet: the ${shortYear(doubt.label)} figures look filed in the wrong unit.`
  if (profit.kind === 'described') {
    const salesPart = half(sales, 'revenue')
    const added = salesPart ? `, with ${salesPart}` : ''
    if (profit.text.startsWith('Moved')) return `From ${a} to ${b}, the company went ${profit.text.replace('Moved ', '')}${added}.`
    return `${profit.text} from ${a} to ${b}${added}.`
  }
  const parts = [half(sales, 'revenue'), half(profit, 'profit')].filter((part) => part !== null)
  if (parts.length === 0) return `There is not enough in the filings to compare ${a} and ${b}.`
  const mixed = sales.kind === 'percent' && profit.kind === 'percent' && sales.ratio * profit.ratio < 0
  return `${b} had ${parts.join(mixed ? ' but ' : ' and ')} than ${a}.`
}

export function compareYears({ company }: Analysis, one: string, other: string): YearComparison | null {
  const pair = [one, other].map((label) => company.years.find((record) => shortYear(record.label) === label))
  const [first, second] = pair.filter((record) => record !== undefined).sort((x, y) => x.year - y.year)
  if (!first || !second || first === second) return null
  const values = (pick: (record: YearRecord) => number | null) => [pick(first), pick(second)] as const
  const caution = [first, second].some((record) => record.unitSuspicion || !record.revenue)
  const row = (name: CompareRow['name'], pick: (record: YearRecord) => number | null): CompareRow & { raw: Change } => {
    const [a, b] = values(pick)
    const raw = compareAmounts(b, a)
    return { name, first: a, second: b, raw, change: caution ? 'Can’t compare' : changeText(raw) }
  }
  const sales = row('Revenue', (record) => record.revenue?.inr ?? null)
  const profit = row('Profit', (record) => record.profit?.inr ?? null)
  const rows = [sales, row('Costs', impliedCosts), profit].map(({ name, first: a, second: b, change }) => ({ name, first: a, second: b, change }))
  return { first, second, verdict: verdictOf(first, second, sales.raw, profit.raw), caution, rows, margins: [marginOf(first), marginOf(second)] }
}
