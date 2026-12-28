import type { Analysis } from '../data/analyze'
import { compareYears } from '../narrative/compare'
import type { Fact } from '../narrative/facts'
import { plainOverview, shortYear } from '../narrative/plain'
import type { Answer, Insight } from './contract'

/** Answers without any AI, for when Gemini has no key, has reached its limit or fails. English only. */

const yearsIn = (question: string, known: string[]): string[] =>
  known.filter((label) => question.includes(label) || new RegExp(`\\b${label.slice(0, 4)}\\b(?!-)`).test(question))

export function answerByRules(question: string, analysis: Analysis, facts: Fact[]): Answer {
  const text = question.toLowerCase().replace(/[–—]/g, '-')
  const has = (pattern: RegExp) => pattern.test(text)
  const known = analysis.company.years.map((record) => shortYear(record.label))
  const years = yearsIn(text, known)
  const pick = (pattern: RegExp) => facts.filter((fact) => pattern.test(fact.id))
  const say = (list: Fact[], view: Answer['view'], shown: string[] = [], lead = ''): Answer => ({
    text: [lead, ...list.slice(0, 3).map((fact) => fact.text)].filter(Boolean).join(' '),
    factIds: list.slice(0, 4).map((fact) => fact.id),
    view,
    years: shown,
  })
  const [first, second] = years
  if (first && second) {
    const comparison = compareYears(analysis, first, second)
    if (comparison) return { text: comparison.verdict, factIds: pick(new RegExp(`^(sales|profit)-(${first}|${second})$`)).map((fact) => fact.id), view: 'compare', years: [first, second] }
  }
  const reliable = analysis.company.years.filter((record) => record.revenue && !record.unitSuspicion).map((record) => shortYear(record.label))
  const latest = reliable.at(-1)

  if (has(/loan|bank|borrow|debt/)) {
    const loans = facts.filter((fact) => /loan/i.test(fact.text))
    if (loans.length > 0) return say([...loans.filter((fact) => fact.id.startsWith('event')), ...loans.filter((fact) => fact.id.startsWith('problem'))], 'none')
  }
  if (has(/director|who runs|owner|shareholder|people/)) {
    const people = facts.filter((fact) => fact.id === 'directors' || (fact.id.startsWith('event') && /shareholder/i.test(fact.text)))
    if (people.length > 0) return say([...people.slice(0, 1), ...people.slice(1).slice(-1)], 'none')
  }
  if (first) {
    const about = pick(new RegExp(`^(sales|profit|kept|missing)-${first}$`))
    if (about.length > 0) return say(about, about.some((fact) => fact.figure) ? 'cards' : 'none', [first])
  }
  if (has(/wrong|problem|missing|mistake|error|trust|check/)) {
    const problems = pick(/^problem-/).slice(0, 3)
    if (problems.length > 0) return { text: problems.map((fact) => `${fact.label}.`).join(' '), factIds: problems.map((fact) => fact.id), view: 'none', years: [] }
  }
  if (has(/loss|lost|lose/)) {
    const losses = facts.filter((fact) => fact.text.startsWith('Loss in'))
    return losses.length > 0 ? say(losses, 'cards') : { text: 'No year in this data shows a loss.', factIds: [], view: 'none', years: [] }
  }
  if (latest && has(/profit|margin|kept|keep|cost|spend/)) return say(pick(new RegExp(`^(profit|kept|costs)-${latest}$`)), 'cards', [latest])
  if (has(/sale|revenue|grow|trend|year|doing|summar|story|explain|chart/)) {
    const plain = plainOverview(analysis)
    if (plain) return { text: plain.headline, factIds: pick(new RegExp(`^(sales|sales-change|profit-change)-${shortYear(plain.record.label)}$`)).map((fact) => fact.id), view: 'trend', years: reliable.slice(-5) }
  }
  return { text: 'We can answer questions about revenue, profit, losses, loans, directors, missing years and problems in the data. Try naming a year, such as ' + (latest ?? 'the latest one') + '.', factIds: [], view: 'none', years: [] }
}

export function insightsByRules(analysis: Analysis, facts: Fact[]): Insight[] {
  const plain = plainOverview(analysis)
  const year = plain ? shortYear(plain.record.label) : ''
  const find = (id: string) => facts.find((fact) => fact.id === id)
  const make = (title: string | undefined, fact: Fact | undefined): Insight[] => (title && fact ? [{ title, text: fact.text, factIds: [fact.id] }] : [])
  const problem = find('problem-1')
  return [
    ...make('How revenue moved', find(`sales-change-${year}`)),
    ...make('What the company keeps', find(`kept-${year}`)),
    ...(problem ? [{ title: problem.label, text: 'This is the most serious thing to check in the filings.', factIds: [problem.id] }] : []),
  ]
}
