import { THRESHOLDS } from '../config/thresholds'
import { compareAmounts, compareMargins, compareWithLastReliableYear, impliedCosts, marginOf } from './derive'
import { formatDate, formatMargin, formatMoney, formatPercent, formatPoints, formatYear, shortCompanyName } from './format'
import { findOutOfSequence, sourceOf } from './quality'
import type { Comparison, NormalizedCompany, SourceRef, StoryEntry, YearRecord } from './types'

/** Turns figures into sentences by rule. Nothing here is written for one company. */

const profitWords = (inr: number): string =>
  inr < 0 ? `a loss of ${formatMoney(Math.abs(inr))}` : inr === 0 ? 'neither profit nor loss' : `a profit of ${formatMoney(inr)}`

const sourcesOf = (record: YearRecord): SourceRef[] =>
  record.filing ? [sourceOf(record.filing, 'revenue'), sourceOf(record.filing, 'profit')] : []

function changeWords(noun: string, comparison: Comparison | null): string | null {
  const change = comparison?.change
  if (!comparison?.from || !change) return null
  switch (change.kind) {
    case 'percent':
      return change.direction === 'flat'
        ? `${noun} did not change`
        : `${noun} ${change.direction === 'up' ? 'rose' : 'fell'} ${formatPercent(Math.abs(change.ratio))}`
    case 'absolute':
      return change.direction === 'flat'
        ? `${noun} did not change`
        : `${noun} ${change.direction === 'up' ? 'rose' : 'fell'} by ${formatMoney(Math.abs(change.amount))}`
    case 'described':
      return change.text
    default:
      return null
  }
}

function missingEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const before = company.years.find((other) => other.year < record.year && other.revenue)
  return {
    tone: 'warning',
    headline: 'No accounts in this file',
    facts: ['Revenue and profit are not reported.'],
    why: before ? 'Growth across this gap can only be measured over two years or more.' : null,
  }
}

function doubtfulEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const { unitSuspicion: doubt, revenue, profit } = record
  if (!doubt || !revenue) return {}
  const margin = marginOf(record)
  return {
    tone: 'warning',
    headline: 'Figures look filed in the wrong unit',
    facts: [
      `As filed, revenue was ${formatMoney(revenue.inr)}${profit ? ` with ${profitWords(profit.inr)}` : ''}. That is about ${Math.round(doubt.timesOff)} times ${doubt.revenueIfLikely > revenue.inr ? 'smaller' : 'larger'} than nearby years.`,
    ],
    why:
      margin === null
        ? null
        : `The profit margin of ${formatMargin(margin)} still holds, because a wrong unit affects both figures equally.`,
    possible: likelyUnitReading(company.years, record),
  }
}

/** What the figures would be under the more likely unit, and what that would mean. */
function likelyUnitReading(years: YearRecord[], record: YearRecord): string | null {
  const doubt = record.unitSuspicion
  if (!doubt) return null
  const profit = doubt.profitIfLikely === null ? '' : ` with ${profitWords(doubt.profitIfLikely)}`
  const next = years.find((other) => other.year === record.year + 1 && !other.unitSuspicion)
  const change = next?.revenue ? compareAmounts(next.revenue.inr, doubt.revenueIfLikely) : null
  const growth =
    next && change?.kind === 'percent' && change.direction !== 'flat'
      ? ` ${next.label} revenue would then be ${change.direction === 'up' ? 'up' : 'down'} ${formatPercent(Math.abs(change.ratio))}.`
      : ''
  return `If the amounts are really in ${doubt.likelyUnit}, revenue was ${formatMoney(doubt.revenueIfLikely)}${profit}.${growth}`
}

function reportedEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const { years } = company
  const { revenue, profit, year } = record
  if (!revenue && !profit) {
    return {
      tone: 'warning',
      headline: 'Accounts filed, but the amounts can’t be read',
      facts: ['Revenue and profit are not reported.'],
    }
  }
  const revenueChange = compareWithLastReliableYear(years, year, 'revenue')
  const profitChange = compareWithLastReliableYear(years, year, 'profit')
  const parts = [changeWords('Revenue', revenueChange), changeWords('profit', profitChange)].filter((part) => part !== null)
  const loss = profit !== null && profit.inr < 0
  const facts = [
    revenue && profit
      ? `Revenue was ${formatMoney(revenue.inr)}, with ${profitWords(profit.inr)}.`
      : revenue
        ? `Revenue was ${formatMoney(revenue.inr)}. Profit is not reported.`
        : `The company made ${profitWords(profit?.inr ?? 0)}. Revenue is not reported.`,
  ]

  const base = revenueChange?.from ? revenueChange : profitChange
  if (base?.from && !base.consecutive) {
    facts.push(`Compared with ${base.from}, the last earlier year that can be relied on.`)
  }
  if (revenueChange?.warnings[0]) facts.push(revenueChange.warnings[0])
  if (record.superseded.length > 0) {
    facts.push(`These are the ${record.filing?.revised ? 'revised' : 'latest'} figures. An earlier version is listed under problems.`)
  }

  const headline =
    parts.length === 0
      ? loss
        ? 'First accounts show a loss'
        : 'First accounts on file'
      : parts.length === 2
        ? `${parts[0] ?? ''}, ${(parts[1] ?? '').replace(/^(Moved|Loss)/, (word) => word.toLowerCase())}`
            .replace(', moved', ' and the company moved')
            .replace(', loss', ', and the loss')
            .replace(', profit', ' and profit')
        : (parts[0] ?? '').replace(/^./, (letter) => letter.toUpperCase())
  const since = base?.from && !base.consecutive ? ` since ${base.from}` : ''

  return { tone: loss ? 'bad' : profit ? 'good' : 'neutral', headline: headline + since, facts, why: whyItMatters(company, record, revenueChange) }
}

function whyItMatters({ years }: NormalizedCompany, record: YearRecord, revenueChange: Comparison | null): string | null {
  const base = years.find((other) => other.label === revenueChange?.from)
  const costsNow = impliedCosts(record)
  const costsBefore = impliedCosts(base)
  const lost = record.profit !== null && record.profit.inr < 0

  if (lost && base?.revenue && record.revenue && costsNow !== null && costsBefore !== null && costsNow > costsBefore) {
    const fell = record.revenue.inr < base.revenue.inr
    return `${fell ? 'Costs went up while revenue went down' : 'Costs grew faster than revenue'}: about ${formatMoney(costsNow - costsBefore)} more than in ${base.label} (calculated as revenue minus profit). The filings don’t break costs down, so they can’t show which cost caused it.`
  }
  if (lost) return 'The company spent more than it earned.'

  const margins = compareMargins(years, record.year)
  const margin = marginOf(record)
  if (margin === null || margins?.points === null || !margins?.from) {
    return margin === null ? null : `It kept ${formatMoney(margin * 100)} of every ₹100 of revenue as profit.`
  }
  if (Math.abs(margins.points) < 0.05) return `Profit margin held at ${formatMargin(margin)}.`
  return `Profit margin ${margins.points > 0 ? 'rose' : 'fell'} by ${formatPoints(margins.points)} to ${formatMargin(margin)}, compared with ${margins.from}.`
}

export function buildStory(company: NormalizedCompany): StoryEntry[] {
  const doubtfulDates = findOutOfSequence(company.filings)
  const known = new Map(company.years.map((record) => [record.year, record]))
  const years = [...new Set([...known.keys(), ...company.events.map((event) => event.year)])].sort((a, b) => a - b)
  return years.map((year): StoryEntry => {
    const record = known.get(year)
    const details = !record
      ? { headline: 'No accounts in this file' }
      : record.status === 'missing'
        ? missingEntry(company, record)
        : record.unitSuspicion
          ? doubtfulEntry(company, record)
          : reportedEntry(company, record)
    return {
      year,
      label: formatYear(year),
      tone: 'neutral',
      headline: '',
      facts: [],
      why: null,
      possible: null,
      sources: record ? sourcesOf(record) : [],
      events: company.events
        .filter((event) => event.year === year)
        .map((event) => {
          const { iso } = event.filing.filed
          const doubt = doubtfulDates.has(event.filing) ? ', but this date looks wrong' : ''
          return `${event.text}${iso ? ` (filed ${formatDate(iso)}${doubt})` : ''}`
        }),
      ...details,
    }
  })
}

export interface Summary {
  sentence: string
  note: string | null
}

/** One sentence on where the company stands in a given year. */
export function summarize(company: NormalizedCompany, year: number | null): Summary {
  const { years } = company
  const short = company.name ? shortCompanyName(company.name) : ''
  const name = short && short.length <= THRESHOLDS.longestNameInSentence ? short : 'This company'
  const record = years.find((item) => item.year === year)
  if (!record) return { sentence: `${name} has no yearly accounts in this file, so its growth and profit can’t be shown.`, note: null }
  if (record.status === 'missing') {
    return { sentence: `${name} has no accounts for ${record.label} in this file.`, note: 'Choose another year to see its figures.' }
  }
  const { revenue, profit, unitSuspicion } = record
  if (unitSuspicion && revenue) {
    return {
      sentence: `${name}’s ${record.label} figures can’t be relied on yet: revenue is filed as only ${formatMoney(revenue.inr)}.`.replace(
        'only ',
        unitSuspicion.revenueIfLikely > revenue.inr ? 'only ' : '',
      ),
      note: likelyUnitReading(years, record),
    }
  }
  if (!revenue) return { sentence: `${name}’s revenue for ${record.label} is not reported.`, note: null }

  const latest = years.filter((item) => item.revenue).at(-1) === record
  const is = latest ? 'is' : 'was'
  const growth = compareWithLastReliableYear(years, record.year, 'revenue')
  const profitGrowth = compareWithLastReliableYear(years, record.year, 'profit')
  const change = growth?.change.kind === 'percent' ? growth.change : null
  const trend =
    !change ? null : Math.abs(change.ratio) < 0.01 ? 'steady' : change.direction === 'up' ? 'growing' : 'shrinking'
  const result = !profit ? null : profit.inr > 0 ? 'profitable' : profit.inr < 0 ? 'making a loss' : 'breaking even'
  const position = [trend, result].filter((word) => word !== null)
  // "growing but making a loss", "shrinking and making a loss", "growing and profitable"
  const joiner = (trend === 'growing') === (result === 'profitable') ? ' and ' : ' but '

  const revenueText = `${record.label} revenue was ${formatMoney(revenue.inr)}${
    change && growth?.from && change.direction !== 'flat'
      ? `, ${formatPercent(Math.abs(change.ratio))} ${change.direction === 'up' ? 'above' : 'below'} ${growth.from}`
      : ''
  }`
  const profitChange = profitGrowth?.change.kind === 'percent' ? profitGrowth.change : null
  const profitText = !profit
    ? 'profit is not reported'
    : profitChange && profitChange.direction !== 'flat'
      ? `profit ${profitChange.direction === 'up' ? 'rose' : 'fell'} ${formatPercent(Math.abs(profitChange.ratio))} to ${formatMoney(profit.inr)}`
      : `it made ${profitWords(profit.inr)}`
  const opening = position.length > 0 ? `${name} ${is} ${position.join(joiner)}: ` : `${name}: `
  const prior = years.find((item) => item.year === record.year - 1)
  const skipped = growth?.from && !growth.consecutive
  return {
    sentence: `${opening}${revenueText}, and ${profitText}.`,
    note: !skipped
      ? null
      : prior?.unitSuspicion
        ? `Compared with ${growth.from ?? ''} because the ${prior.label} figures look filed in the wrong unit.`
        : `Compared with ${growth.from ?? ''} because ${formatYear(record.year - 1)} is not reported.`,
  }
}
