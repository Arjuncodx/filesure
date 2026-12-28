import type { Analysis } from '../../data/analyze'
import { compareWithLastReliableYear, marginOf } from '../../data/derive'
import { formatPercent } from '../../data/format'
import type { YearRecord } from '../../data/types'

/** Everyday wording for the first screen, built from the same tested comparisons as the rest of the app. */

const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

export interface PlainOverview {
  headline: string
  record: YearRecord
  base: YearRecord | null
  salesChange: string | null
  profitChange: string | null
  /** Rupees kept from every ₹100, rounded for speech. */
  kept: number | null
}

export const shortYear = (label: string): string => label.replace('FY', '')

export function plainOverview({ company }: Analysis): PlainOverview | null {
  const { years } = company
  const record = years.filter((item) => item.revenue && !item.unitSuspicion).at(-1)
  if (!record) return null
  const sales = compareWithLastReliableYear(years, record.year, 'revenue')
  const profit = compareWithLastReliableYear(years, record.year, 'profit')
  const base = years.find((item) => item.label === sales?.from) ?? null
  const margin = marginOf(record)

  const ratio = sales?.change.kind === 'percent' ? sales.change.ratio : null
  const profitRatio = profit?.change.kind === 'percent' && profit.from === sales?.from ? profit.change.ratio : null
  const span = base ? record.year - base.year : 0
  const time = span === 1 ? 'in a year' : `in ${COUNT[span] ?? String(span)} years`

  let headline = `These are the first accounts for ${shortYear(record.label)}.`
  if (ratio !== null) {
    const first = ratio === 0 ? `Sales stayed level ${time}` : `Sales ${ratio > 0 ? 'grew' : 'fell'} ${formatPercent(Math.abs(ratio))} ${time}`
    const second =
      record.profit && record.profit.inr < 0
        ? ', and the company made a loss.'
        : profitRatio === null
          ? '.'
          : ratio > 0 && profitRatio > ratio
            ? ', and profit grew even faster.'
            : profitRatio > 0
              ? `${ratio > 0 ? ', and profit grew too' : ', but profit still grew'}.`
              : `, ${ratio > 0 ? 'but' : 'and'} profit fell.`
    headline = first + second
  }

  const words = (value: number | null) =>
    value === null || !base || value === 0
      ? null
      : `${formatPercent(Math.abs(value))} ${value > 0 ? 'more' : 'less'} than ${shortYear(base.label)}`
  return {
    headline,
    record,
    base,
    salesChange: words(ratio),
    profitChange: words(profitRatio),
    kept: margin === null ? null : Math.round(margin * 100),
  }
}
