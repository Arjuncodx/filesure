import type { Analysis } from '../data/analyze'
import { compareWithLastReliableYear, marginOf } from '../data/derive'
import { formatDate, formatMoney, formatPercent } from '../data/format'
import { findOutOfSequence } from '../data/quality'
import type { SourceRef, YearRecord } from '../data/types'
import { momentText } from './moments'
import { shortYear } from './plain'

/** Each year as a short chapter. Titles and sentences follow from the figures; none is written for one company. */

export type MomentKind = 'start' | 'loan' | 'shares' | 'people' | 'return' | 'other'

export interface Moment {
  kind: MomentKind
  text: string
  filed: string | null
  dateInDoubt: boolean
  filingId: string | null
  form: string
}

export interface Chapter {
  year: number
  label: string
  title: string
  tone: 'good' | 'bad' | 'neutral' | 'warning'
  /** The one number to remember, or null when nothing was filed. */
  figure: { label: string; inr: number } | null
  /** At most two. */
  sentences: string[]
  /** What the data suggests but does not prove. */
  possible: string | null
  margin: number | null
  record: YearRecord | null
  moments: Moment[]
  sources: SourceRef[]
}

const kindOf = (form: string): MomentKind =>
  /incorporat/i.test(form)
    ? 'start'
    : /loan|charge/i.test(form)
      ? 'loan'
      : /share|allot/i.test(form)
        ? 'shares'
        : /director/i.test(form)
          ? 'people'
          : /return/i.test(form)
            ? 'return'
            : 'other'

function titleOf(record: YearRecord, years: YearRecord[]): string {
  if (record.status === 'missing') return 'The missing year'
  if (record.unitSuspicion) return 'A number that doesn’t fit'
  const { revenue, profit } = record
  if (!revenue && !profit) return 'Accounts we can’t read'

  const earlier = years.filter((item) => item.year < record.year && !item.unitSuspicion && item.status === 'reported')
  const last = earlier.at(-1)
  const wasProfitable = earlier.some((item) => (item.profit?.inr ?? 0) > 0)
  if (profit && profit.inr < 0) return !last ? 'A start at a loss' : (last.profit?.inr ?? 0) < 0 ? 'Another loss' : 'Profit turns to loss'
  if (profit && profit.inr > 0 && (last?.profit?.inr ?? 0) < 0) return wasProfitable ? 'Back in profit' : 'The first profit'

  const change = compareWithLastReliableYear(years, record.year, 'revenue')?.change
  if (!last || change?.kind !== 'percent') return last ? 'Another year on file' : 'The first accounts'
  const isLatest = years.filter((item) => item.revenue).at(-1) === record
  const isBiggest = earlier.every((item) => (item.revenue?.inr ?? 0) < (revenue?.inr ?? 0))
  if (isLatest && isBiggest) return 'The biggest year yet'
  if (change.ratio >= 1) return change.ratio < 1.1 ? 'Revenue doubled' : 'Revenue more than doubled'
  if (change.ratio >= 0.25) return 'A big jump in revenue'
  if (change.ratio > 0.01) return 'Steady growth'
  return change.ratio < -0.01 ? 'Revenue slipped' : 'Revenue held level'
}

function sentencesOf(record: YearRecord, years: YearRecord[]): string[] {
  const { revenue, profit, unitSuspicion } = record
  if (record.status === 'missing') return ['There are no accounts for this year in the data, so revenue and profit are not reported.', 'We left a gap. We did not guess.']
  if (unitSuspicion && revenue) {
    return [
      `Revenue was filed as ${formatMoney(revenue.inr)}, about ${Math.round(unitSuspicion.timesOff)} times ${unitSuspicion.revenueIfLikely > revenue.inr ? 'smaller' : 'larger'} than nearby years.`,
      'We kept the figure as filed and left it out of all growth figures.',
    ]
  }
  const lines = [
    revenue && profit
      ? profit.inr < 0
        ? `Revenue was ${formatMoney(revenue.inr)}, but costs were ${formatMoney(Math.abs(profit.inr))} higher.`
        : `Revenue was ${formatMoney(revenue.inr)}, and ${formatMoney(profit.inr)} was left as profit.`
      : revenue
        ? `Revenue was ${formatMoney(revenue.inr)}. Profit is not reported.`
        : 'Revenue is not reported.',
  ]
  const comparison = compareWithLastReliableYear(years, record.year, 'revenue')
  if (record.startedOn) lines.push(`It was a short year: the company only began on ${formatDate(record.startedOn)}.`)
  else if (comparison?.from && comparison.change.kind === 'percent' && comparison.change.direction !== 'flat') {
    const { ratio } = comparison.change
    lines.push(`Revenue was ${formatPercent(Math.abs(ratio))} ${ratio > 0 ? 'higher' : 'lower'} than in ${shortYear(comparison.from)}.`)
  }
  return lines
}

export function buildChapters({ company, story }: Analysis): Chapter[] {
  const doubtful = findOutOfSequence(company.filings)
  return story.map(({ year, label, tone, sources }): Chapter => {
    const record = company.years.find((item) => item.year === year) ?? null
    const doubt = record?.unitSuspicion
    const loss = record?.profit && record.profit.inr < 0 && !record.unitSuspicion ? record.profit.inr : null
    return {
      year,
      label: shortYear(label),
      title: record ? titleOf(record, company.years) : 'Other filings',
      tone,
      figure: loss !== null ? { label: 'Loss', inr: Math.abs(loss) } : record?.revenue ? { label: 'Revenue', inr: record.revenue.inr } : null,
      sentences: record ? sentencesOf(record, company.years) : ['No accounts for this year are in the data.'],
      possible: doubt
        ? `The amounts may be in ${doubt.likelyUnit}. Revenue would then be ${formatMoney(doubt.revenueIfLikely)}${doubt.profitIfLikely === null ? '' : `, with ${doubt.profitIfLikely < 0 ? 'a loss' : 'profit'} of ${formatMoney(Math.abs(doubt.profitIfLikely))}`}.`
        : null,
      margin: record ? marginOf(record) : null,
      record,
      sources,
      moments: company.events
        .filter((event) => event.year === year)
        .map((event) => ({
          kind: kindOf(event.filing.form),
          text: momentText(event),
          filed: event.filing.filed.iso,
          dateInDoubt: doubtful.has(event.filing),
          filingId: event.filing.id,
          form: event.filing.form,
        })),
    }
  })
}
