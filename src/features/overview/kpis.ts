import {
  compareMargins,
  compareWithLastReliableYear,
  compareWithPriorYear,
  marginOf,
  type Metric,
} from '../../data/derive'
import { formatMargin, formatMoney, formatPercent, formatPoints, formatYear } from '../../data/format'
import type { Comparison, Direction, Money, YearRecord } from '../../data/types'

export interface Kpi {
  id: string
  label: string
  money: Money | null
  /** Used when the value is not an amount, or is not reported. */
  text: string
  change: { text: string; direction: Direction; tone: 'good' | 'bad' | 'neutral' } | null
  previous: string
  warnings: string[]
}

const toneOf = (direction: Direction) => (direction === 'up' ? 'good' : direction === 'down' ? 'bad' : 'neutral')

function changeOf(comparison: Comparison | null): Kpi['change'] {
  if (!comparison?.from) return null
  const { change, from } = comparison
  if (change.kind === 'none' || change.kind === 'withheld') return null
  const amount = `${change.amount < 0 ? '−' : '+'}${formatMoney(Math.abs(change.amount))}`
  const text =
    change.direction === 'flat'
      ? `No change since ${from}`
      : change.kind === 'percent'
        ? `${formatPercent(Math.abs(change.ratio))} ${change.direction} on ${from} (${amount})`
        : change.kind === 'described'
          ? `${change.text} since ${from}`
          : `${amount} on ${from}. ${change.reason}`
  return { text, direction: change.direction, tone: toneOf(change.direction) }
}

function amountKpi(years: YearRecord[], record: YearRecord, metric: Metric, label: string): Kpi {
  const prior = compareWithPriorYear(years, record.year, metric)
  const before = years.find((item) => item.year === record.year - 1)
  const priorLabel = formatYear(record.year - 1)
  const reliable = compareWithLastReliableYear(years, record.year, metric)
  const money = record[metric]
  return {
    id: metric,
    label,
    money,
    text: 'Not reported',
    change: changeOf(reliable),
    previous: !before
      ? 'No prior year data'
      : `${priorLabel}: ${before[metric] ? formatMoney(before[metric].inr) : 'Not reported'}${
          prior?.change.kind === 'withheld' && before.unitSuspicion ? ' as filed, unit in doubt' : ''
        }`,
    warnings: [
      ...(record.unitSuspicion && money ? ['Shown as filed. The unit looks wrong, so no change is shown.'] : []),
      ...(reliable?.warnings ?? []),
    ],
  }
}

export function buildKpis(years: YearRecord[], year: number): Kpi[] {
  const record = years.find((item) => item.year === year)
  if (!record) return []
  const margin = marginOf(record)
  const before = marginOf(years.find((item) => item.year === year - 1))
  const margins = compareMargins(years, year)
  const points = margins?.points ?? null
  const direction: Direction = points === null || Math.abs(points) < 0.05 ? 'flat' : points > 0 ? 'up' : 'down'
  return [
    amountKpi(years, record, 'revenue', 'Revenue'),
    amountKpi(years, record, 'profit', 'Net profit'),
    {
      id: 'margin',
      label: 'Profit margin',
      money: null,
      text: margin === null ? 'Not available' : formatMargin(margin),
      change:
        points === null
          ? null
          : {
              text:
                direction === 'flat'
                  ? `No change since ${margins?.from ?? ''}`
                  : `${formatPoints(points)} ${direction} on ${margins?.from ?? ''}`,
              direction,
              tone: toneOf(direction),
            },
      previous:
        before === null ? 'No prior year data' : `${formatYear(year - 1)}: ${formatMargin(before)}`,
      warnings: [],
    },
  ]
}
