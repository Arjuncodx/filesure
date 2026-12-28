import { formatDate, formatMoney } from './format'
import type { Change, Comparison, Direction, MarginComparison, YearRecord } from './types'

export type Metric = 'revenue' | 'profit'

const directionOf = (amount: number): Direction => (amount > 0 ? 'up' : amount < 0 ? 'down' : 'flat')

/** The calculation rules for comparing two amounts. */
export function compareAmounts(current: number | null, previous: number | null): Change {
  if (current === null) return { kind: 'none', reason: 'Not reported' }
  if (previous === null) return { kind: 'none', reason: 'No prior year data' }
  const amount = current - previous
  const direction = directionOf(amount)
  if (previous === 0) return { kind: 'absolute', amount, direction, reason: 'No percentage: the earlier figure was zero' }
  if (previous < 0) {
    const size = formatMoney(Math.abs(amount))
    const text =
      current > 0
        ? 'Moved from loss to profit'
        : current === 0
          ? 'Moved from loss to break-even'
          : amount > 0
            ? `Loss narrowed by ${size}`
            : amount < 0
              ? `Loss widened by ${size}`
              : 'Loss unchanged'
    return { kind: 'described', amount, direction, text }
  }
  if (current < 0) return { kind: 'described', amount, direction, text: 'Moved from profit to loss' }
  return { kind: 'percent', amount, ratio: amount / previous, direction }
}

const valueOf = (record: YearRecord | undefined, metric: Metric): number | null => record?.[metric]?.inr ?? null

const periodWarnings = (records: (YearRecord | undefined)[]): string[] =>
  records.flatMap((record) =>
    record?.startedOn
      ? [`${record.label} was not a full year: the company was registered on ${formatDate(record.startedOn)}.`]
      : [],
  )

function compareRecords(current: YearRecord, previous: YearRecord | undefined, metric: Metric): Comparison {
  const doubtful = [current, previous].find((record) => record?.unitSuspicion)
  const change = compareAmounts(valueOf(current, metric), valueOf(previous, metric))
  return {
    from: previous && change.kind !== 'none' ? previous.label : null,
    to: current.label,
    consecutive: previous !== undefined && previous.year === current.year - 1,
    change:
      doubtful && change.kind !== 'none'
        ? { kind: 'withheld', reason: `Not shown: the ${doubtful.label} unit looks wrong` }
        : change,
    warnings: change.kind === 'none' ? [] : periodWarnings([current, previous]),
  }
}

const find = (years: YearRecord[], year: number): YearRecord | undefined => years.find((record) => record.year === year)

/** Compares with the financial year immediately before, and only that one. */
export function compareWithPriorYear(years: YearRecord[], year: number, metric: Metric): Comparison | null {
  const current = find(years, year)
  return current ? compareRecords(current, find(years, year - 1), metric) : null
}

/** Compares with the latest earlier year whose figures are present and not in doubt. */
export function compareWithLastReliableYear(years: YearRecord[], year: number, metric: Metric): Comparison | null {
  const current = find(years, year)
  if (!current || current.unitSuspicion || valueOf(current, metric) === null) return null
  const previous = years
    .filter((record) => record.year < year && !record.unitSuspicion && valueOf(record, metric) !== null)
    .at(-1)
  return previous ? compareRecords(current, previous, metric) : null
}

/** Profit as a share of revenue. A wrong unit cancels out, because both figures share it. */
export function marginOf(record: YearRecord | undefined): number | null {
  const revenue = valueOf(record, 'revenue')
  const profit = valueOf(record, 'profit')
  return revenue === null || profit === null || revenue === 0 ? null : profit / revenue
}

export function compareMargins(years: YearRecord[], year: number): MarginComparison | null {
  const current = find(years, year)
  if (!current) return null
  const previous = find(years, year - 1)
  const now = marginOf(current)
  const before = marginOf(previous)
  const points = now === null || before === null ? null : (now - before) * 100
  return {
    from: points === null ? null : (previous?.label ?? null),
    to: current.label,
    consecutive: true,
    points,
    reason: points !== null ? null : now === null ? 'Not available' : 'No prior year data',
  }
}

/** Revenue minus profit: every cost and tax, less any other income. A calculated figure. */
export function impliedCosts(record: YearRecord | undefined): number | null {
  const revenue = valueOf(record, 'revenue')
  const profit = valueOf(record, 'profit')
  return revenue === null || profit === null ? null : revenue - profit
}
