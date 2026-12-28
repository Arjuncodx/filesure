import type { Analysis } from '../data/analyze'
import { compareWithLastReliableYear, impliedCosts, marginOf } from '../data/derive'
import { formatDate, formatMoney, formatPercent, joinWords } from '../data/format'
import type { Change, YearRecord } from '../data/types'
import { buildChapters } from './chapters'
import { buildFindings } from './findings'
import { keptFrom100, shortYear } from './plain'

/** Everything the assistant may talk about. Our code does every calculation; the AI only receives these sentences. */
export interface Fact {
  id: string
  /** The full statement, sent to the AI. */
  text: string
  label: string
  /** The number on its own, for a number card. */
  figure: string | null
  /** Where in the app the figure can be checked. */
  href: string
  /** The filings it comes from, for citations. A comparison of two years has two; a missing year has none. */
  sources: Source[]
}

export interface Source {
  id: string
  name: string
}

const accountsOf = (record: YearRecord | undefined): Source[] => (record?.filing?.id ? [{ id: record.filing.id, name: `Accounts ${shortYear(record.label)}` }] : [])

/** Keeps the request small for companies with a very long history. */
export const FACT_YEARS = 15

function yearFacts(record: YearRecord, years: YearRecord[]): Fact[] {
  const year = shortYear(record.label)
  const href = `/performance#year-${record.year}`
  const facts: Fact[] = []
  const add = (kind: string, label: string, figure: string | null, text: string, sources = accountsOf(record)) => facts.push({ id: `${kind}-${year}`, label, figure, text, href, sources })

  if (record.status === 'missing') {
    add('missing', `Accounts for ${year}`, null, `There are no accounts for ${year} in the data. Revenue and profit for ${year} are not reported.`)
    return facts
  }
  const doubt = record.unitSuspicion
  const note = doubt ? ' as filed, but the unit is in doubt, so do not compare it with other years' : ''
  const { revenue, profit } = record
  if (revenue) add('sales', `Revenue in ${year}`, formatMoney(revenue.inr), `Revenue in ${year} was ${formatMoney(revenue.inr)}${note}.`)
  else add('sales', `Revenue in ${year}`, null, `Revenue in ${year} is not reported.`)
  if (profit) {
    const word = profit.inr < 0 ? 'Loss' : 'Profit'
    add('profit', `${word} in ${year}`, formatMoney(Math.abs(profit.inr)), `${word} in ${year} was ${formatMoney(Math.abs(profit.inr))}${note}.`)
  } else add('profit', `Profit in ${year}`, null, `Profit in ${year} is not reported.`)
  if (doubt) return facts

  const costs = impliedCosts(record)
  if (costs !== null) add('costs', `Costs in ${year}`, formatMoney(costs), `Costs in ${year} were ${formatMoney(costs)}. This is revenue minus profit; the filings do not say what the money was spent on.`)
  const margin = marginOf(record)
  if (margin !== null) {
    const amount = keptFrom100(Math.abs(margin))
    add('kept', `${margin < 0 ? 'Lost for' : 'Kept from'} every ₹100 in ${year}`, amount, `In ${year} the company ${margin < 0 ? 'lost' : 'kept'} ${amount} ${margin < 0 ? 'for' : 'from'} every ₹100 of revenue.`)
  }
  for (const [metric, word] of [['revenue', 'Revenue'], ['profit', 'Profit']] as const) {
    const comparison = compareWithLastReliableYear(years, record.year, metric)
    const change: Change | undefined = comparison?.change
    if (!comparison?.from || change?.kind !== 'percent' || change.direction === 'flat') continue
    const size = `${formatPercent(Math.abs(change.ratio))} ${change.ratio > 0 ? 'more' : 'less'}`
    const from = shortYear(comparison.from)
    add(metric === 'revenue' ? 'sales-change' : 'profit-change', `${word} in ${year}, against ${from}`, size, `${word} in ${year} was ${size} than in ${from}.`, [...accountsOf(record), ...accountsOf(years.find((item) => item.label === comparison.from))])
  }
  return facts
}

/** Who should be a director now, from the names that joined and left. */
function directorsFact({ company }: Analysis): Fact[] {
  const people = new Set<string>()
  let last: number | null = null
  let sources: Source[] = []
  for (const { filing, year } of company.events) {
    const form = filing.form.toLowerCase()
    const { directors, name } = filing.raw
    if (form === 'incorporation' && Array.isArray(directors)) directors.forEach((person) => typeof person === 'string' && people.add(person))
    else if (form === 'director joined' && typeof name === 'string') people.add(name)
    else if (form === 'director left' && typeof name === 'string') people.delete(name)
    else continue
    last = year
    sources = filing.id ? [{ id: filing.id, name: filing.form }] : []
  }
  if (people.size === 0 || last === null) return []
  const text = `Going by the names that joined and left in these filings, the directors who run the company are ${joinWords([...people])}.`
  return [{ id: 'directors', label: 'Directors', figure: null, text, href: `/performance#year-${last}`, sources }]
}

const built = new WeakMap<Analysis, Fact[]>()

/** Built once per company, because several parts of the page use them. */
export function buildFacts(analysis: Analysis): Fact[] {
  const facts = built.get(analysis) ?? listFacts(analysis)
  built.set(analysis, facts)
  return facts
}

/** Every filing a problem was found in, each named once. */
function sourcesOf({ company }: Analysis, ids: (string | null | undefined)[]): Source[] {
  return [...new Set(ids)].flatMap((id) => {
    const filing = company.filings.find((item) => item.id !== null && item.id === id)
    return filing?.id ? [{ id: filing.id, name: filing.form }] : []
  })
}

function listFacts(analysis: Analysis): Fact[] {
  const { years } = analysis.company
  const first = analysis.latestYear === null ? -Infinity : analysis.latestYear - FACT_YEARS
  const findings = buildFindings(analysis)
  return [
    ...years.filter((record) => record.year > first).flatMap((record) => yearFacts(record, years)),
    ...findings.slice(0, 12).map((finding, index): Fact => ({
      id: `problem-${index + 1}`,
      label: finding.title,
      figure: null,
      text: `Problem in the data: ${finding.title}. ${finding.meaning} What was done: ${finding.done} What the reader can do: ${finding.action}${finding.possible ? ` Possible explanation, not proven: ${finding.possible}` : ''}`,
      href: `/quality#${finding.id}`,
      sources: sourcesOf(analysis, finding.sources.map((source) => source.filingId)),
    })),
    ...directorsFact(analysis),
    ...buildChapters(analysis)
      .filter((chapter) => chapter.year > first)
      .flatMap((chapter) => chapter.moments.slice(0, 6).map((moment) => ({ chapter, moment })))
      .slice(0, 40)
      .map(({ chapter, moment }, index): Fact => ({
        id: `event-${index + 1}`,
        label: moment.text,
        figure: null,
        text: `${moment.text}. ${moment.filed ? `Filed on ${formatDate(moment.filed)}, in ${chapter.label}.` : 'The filing date is not reported.'}${moment.dateInDoubt ? ' This date looks wrong.' : ''}`,
        href: `/performance#year-${chapter.year}`,
        sources: moment.filingId ? [{ id: moment.filingId, name: moment.form }] : [],
      })),
  ]
}
