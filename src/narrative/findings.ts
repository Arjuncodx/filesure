import type { Analysis } from '../data/analyze'
import { formatDate, formatMoney } from '../data/format'
import { findOutOfSequence } from '../data/quality'
import type { CheckId, Filing, QualityIssue, SourceRef, YearRecord } from '../data/types'
import { plainWords, shortYear } from './plain'

/** Each data problem in everyday words, with the figures needed to draw it. */

export type Picture =
  | { kind: 'gap'; years: { label: string; inr: number | null; missing: boolean }[] }
  | { kind: 'unit'; bars: { label: string; inr: number; ifLikely: number | null }[]; unit: string }
  | { kind: 'loan'; amount: string | null; repaid: string; recorded: string; likely: [string, string] | null }
  | { kind: 'copies'; id: string; rows: { name: string; first: string; second: string }[] }
  | { kind: 'revised'; rows: { name: string; before: number; after: number }[] }

export interface Finding {
  id: string
  check: CheckId
  serious: boolean
  title: string
  /** A few words for small spaces. */
  short: string
  meaning: string
  done: string
  action: string
  possible: string | null
  /** The full account from the data checks. */
  details: string
  picture: Picture | null
  sources: SourceRef[]
}

type Words = Pick<Finding, 'title' | 'short' | 'meaning' | 'done'> & Partial<Pick<Finding, 'action' | 'picture' | 'possible'>>

const filingAt = (filings: Filing[], source: SourceRef | undefined) => filings.find((filing) => source?.path.startsWith(`${filing.path}.`))

function gap(years: YearRecord[], record: YearRecord): Picture {
  const at = years.indexOf(record)
  return {
    kind: 'gap',
    years: years.slice(Math.max(0, at - 2), at + 3).map((item) => ({ label: shortYear(item.label), inr: item.revenue?.inr ?? null, missing: item.status === 'missing' })),
  }
}

function describe(issue: QualityIssue, { company }: Analysis): Words | null {
  const { years, filings, duplicates } = company
  const record = years.find((item) => item.label === issue.years[0])
  const label = record ? shortYear(record.label) : ''

  if (issue.check === 'missing-years' && record) {
    return {
      title: `The ${label} accounts are missing`,
      short: `${label} is missing`,
      meaning: 'Nobody can tell from this data how that year went.',
      done: 'We left a gap. We did not guess.',
      picture: gap(years, record),
    }
  }
  if (issue.check === 'units' && record?.unitSuspicion && record.revenue) {
    const doubt = record.unitSuspicion
    const small = doubt.revenueIfLikely > record.revenue.inr
    const at = years.indexOf(record)
    const near = years.slice(Math.max(0, at - 2), at + 3).flatMap((item) =>
      item.revenue ? [{ label: shortYear(item.label), inr: item.revenue.inr, ifLikely: item === record ? doubt.revenueIfLikely : null }] : [],
    )
    return {
      title: `${label} revenue looks far too ${small ? 'small' : 'big'}`,
      short: `${label} revenue looks wrong`,
      meaning: `${formatMoney(record.revenue.inr)} is about ${Math.round(doubt.timesOff)} times ${small ? 'less' : 'more'} than nearby years.`,
      done: 'We kept the figure as filed and left it out of all growth figures.',
      picture: { kind: 'unit', bars: near, unit: doubt.likelyUnit },
    }
  }
  if (issue.check === 'dates' && issue.severity === 'high') {
    const [loan, repaid] = [filingAt(filings, issue.sources[0]), filingAt(filings, issue.sources[1])]
    if (!loan?.filed.iso || !repaid?.filed.iso) return null
    const clue = findOutOfSequence(filings).get(repaid)
    const [from, to] = [clue?.after.filed.iso, clue?.before.filed.iso]
    return {
      title: 'A loan was paid back before it was taken',
      short: 'Loan dates don’t add up',
      meaning: 'One of the two dates must be wrong, so we can’t say if the loan is closed.',
      done: 'We kept both dates as filed.',
      possible: from && to ? `The paid-back date is wrong. This filing’s number, ${repaid.id ?? ''}, fits ${spanWords([from, to])}.` : null,
      picture: {
        kind: 'loan',
        amount: typeof loan.raw.amount_inr === 'number' ? formatMoney(loan.raw.amount_inr) : null,
        repaid: repaid.filed.iso,
        recorded: loan.filed.iso,
        likely: from && to ? [from, to] : null,
      },
    }
  }
  if (issue.check === 'duplicates') {
    const group = duplicates.find((item) => issue.sources.some((source) => source.path.startsWith(`${item.kept.path}.`)))
    const other = group?.dropped[0]
    if (!group || !other) return null
    const show = (filing: Filing, field: 'revenue' | 'profit') => (filing[field] ? formatMoney(filing[field].inr) : 'Not reported')
    const rows = [
      { name: 'Number', first: other.id ?? 'None', second: group.kept.id ?? 'None' },
      { name: 'Filed on', first: other.filed.original ?? 'Not reported', second: group.kept.filed.original ?? 'Not reported' },
      { name: 'Revenue', first: show(other, 'revenue'), second: show(group.kept, 'revenue') },
      { name: 'Profit', first: show(other, 'profit'), second: show(group.kept, 'profit') },
    ]
    return {
      title: `Filing ${group.id} is in the data twice`,
      short: 'One filing is listed twice',
      meaning: group.conflicting ? 'The two copies don’t agree, so one of them is wrong.' : 'It is the same document. Counting both would inflate that year.',
      done: group.conflicting ? 'We used the last copy.' : 'We counted it once.',
      picture: { kind: 'copies', id: group.id, rows },
    }
  }
  if (issue.check === 'revisions' && record?.filing) {
    const before = record.superseded.at(-1)
    const now = record.filing
    const rows = (['revenue', 'profit'] as const).flatMap((field) => {
      const [was, is] = [before?.[field], now[field]]
      return was && is ? [{ name: field === 'revenue' ? 'Revenue' : 'Profit', before: was.inr, after: is.inr }] : []
    })
    return {
      title: now.revised ? `The ${label} accounts were corrected later` : `${label} has two sets of accounts`,
      short: now.revised ? `${label} was corrected` : `${label} has two versions`,
      meaning: now.revised ? 'The company replaced its first figures with new ones.' : 'Neither set says it replaces the other.',
      done: now.revised ? 'We use the corrected figures everywhere.' : 'We use the later set.',
      picture: rows.length > 0 ? { kind: 'revised', rows } : null,
    }
  }
  if (issue.check === 'annual-returns') {
    return {
      title: plainWords(issue.title),
      short: 'Annual returns are missing',
      meaning: 'An annual return is the yearly list of who owns and runs the company.',
      done: 'We only say they are not in this data. They may have been filed.',
    }
  }
  if (issue.check === 'units') {
    return {
      title: 'Amounts were written in different units',
      short: 'Mixed units',
      meaning: plainWords(issue.explanation),
      done: 'We turned every amount into rupees first, then compared.',
    }
  }
  return null
}

const built = new WeakMap<Analysis, Finding[]>()

/** Built once per company, because the page frame and the pages both use them. */
export function buildFindings(analysis: Analysis): Finding[] {
  const findings = built.get(analysis) ?? listFindings(analysis)
  built.set(analysis, findings)
  return findings
}

function listFindings(analysis: Analysis): Finding[] {
  return analysis.issues.map((issue): Finding => {
    const words = describe(issue, analysis)
    const title = plainWords(issue.title)
    const doubt = analysis.company.years.find((item) => item.label === issue.years[0])?.unitSuspicion
    return {
      id: issue.id,
      check: issue.check,
      serious: issue.severity !== 'low',
      title,
      short: title,
      meaning: plainWords(issue.explanation),
      done: plainWords(issue.handled),
      action: plainWords(issue.action),
      details: plainWords(issue.explanation),
      possible:
        issue.check === 'units' && doubt
          ? `The amounts may be in ${doubt.likelyUnit}. Revenue would then be ${formatMoney(doubt.revenueIfLikely)}, close to nearby years.`
          : issue.possible && plainWords(issue.possible),
      picture: null,
      sources: issue.sources,
      ...words,
    }
  })
}

export const spanWords = ([from, to]: [string, string]): string => `between ${formatDate(from)} and ${formatDate(to)}`
