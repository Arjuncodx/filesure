import { THRESHOLDS } from '../config/thresholds'
import { compareWithPriorYear } from './derive'
import { formatDate, formatMoney, formatPercent, formatYear, joinWords } from './format'
import { isAccounts, isAnnualReturn } from './normalize'
import type { CheckId, Filing, NormalizedCompany, QualityCheck, QualityIssue, Severity, SourceRef } from './types'
import { daysBetween } from './values'

/** Runs every data-quality check. Each one reports what it found, or that it passed. */

const show = (value: unknown): string =>
  value === undefined || value === null ? 'not reported' : typeof value === 'object' ? JSON.stringify(value) : String(value)

export const sourceOf = (filing: Filing, field: string): SourceRef => ({
  filingId: filing.id,
  path: `${filing.path}.${field}`,
  field,
  original: show(filing.raw[field]),
  unit: field === 'revenue' || field === 'profit' ? filing.unitOriginal : null,
})

const nameOf = (filing: Filing): string => (filing.id ? `Filing ${filing.id}` : `The record at ${filing.path}`)
const yearsOf = (filing: Filing): string[] => (filing.year === null ? [] : [formatYear(filing.year)])
const dateOf = (filing: Filing): string => (filing.filed.iso ? formatDate(filing.filed.iso) : 'an unknown date')

type Draft = Omit<QualityIssue, 'id' | 'check' | 'possible'> & { possible?: string }

function check(id: CheckId, title: string, passed: string, drafts: Draft[]): QualityCheck {
  const issues = drafts.map((draft, index) => ({
    ...draft,
    possible: draft.possible ?? null,
    check: id,
    id: `issue-${id}-${index + 1}`,
  }))
  const found = issues.length === 1 ? '1 thing to know' : `${issues.length} things to know`
  return { id, title, status: issues.length > 0 ? 'found' : 'passed', detail: issues.length > 0 ? found : passed, issues }
}

function missingYears({ years }: NormalizedCompany): QualityCheck {
  const missing = years.filter((record) => record.status === 'missing')
  const drafts = missing.map((record): Draft => ({
    severity: 'high',
    years: [record.label],
    field: 'Accounts',
    title: `No accounts for ${record.label}`,
    explanation: `There are accounts before and after ${record.label}, but none for the year itself.`,
    handled: 'We show the year as “Not reported” and leave a gap in the chart. Nothing is estimated.',
    action: `Ask the company or its accountant for the ${record.label} accounts.`,
    sources: [],
  }))
  const passed =
    years.length === 0 ? 'No accounts to check.' : 'Every year between the first and last accounts is present.'
  return check('missing-years', 'Every year is present', passed, drafts)
}

function units({ years }: NormalizedCompany): QualityCheck {
  const drafts = years.flatMap((record): Draft[] => {
    const { unitSuspicion: doubt, filing, revenue } = record
    if (!doubt || !filing || !revenue) return []
    const size = Math.round(doubt.timesOff)
    const smaller = doubt.revenueIfLikely > revenue.inr
    return [
      {
        severity: 'high',
        years: [record.label],
        field: 'Unit',
        title: `${record.label} looks filed in the wrong unit`,
        explanation: `Revenue is filed as ${revenue.source.original} ${doubt.filedUnit}. That is about ${size} times ${smaller ? 'smaller' : 'larger'} than nearby years.`,
        handled: `We kept the figure as filed, marked it, and left it out of every growth figure.`,
        possible: `The unit should say ${doubt.likelyUnit}. Revenue would then be ${formatMoney(doubt.revenueIfLikely)}, in line with nearby years.`,
        action: `Check the unit on the ${record.label} accounts${filing.id ? ` (${filing.id})` : ''}. If it is wrong, ask for a correction.`,
        sources: [sourceOf(filing, 'unit'), sourceOf(filing, 'revenue'), sourceOf(filing, 'profit')],
      },
    ]
  })
  const reported = years.flatMap((record) => (record.filing?.unit ? [record.filing] : []))
  const used = [...new Set(reported.map((filing) => filing.unit))].filter((unit) => unit !== null)
  if (used.length > 1) {
    drafts.push({
      severity: 'low',
      years: [],
      field: 'Unit',
      title: `Accounts use ${used.length} different units`,
      explanation: `Some years are filed in ${joinWords(used)}, so the raw numbers cannot be compared directly.`,
      handled: 'We converted every amount to rupees, then show it in lakh or crore. Open any figure to see the original.',
      action: 'Nothing to do.',
      sources: reported
        .filter((filing, index) => reported.findIndex((other) => other.unit === filing.unit) === index)
        .map((filing) => sourceOf(filing, 'unit')),
    })
  }
  return check('units', 'Units are consistent', 'Every year uses the same unit, at a believable scale.', drafts)
}

function duplicates({ duplicates: groups }: NormalizedCompany): QualityCheck {
  const drafts = groups.map((group): Draft => {
    const all = [...group.dropped, group.kept]
    const dates = [...new Set(all.map((filing) => filing.filed.original ?? 'no date'))]
    const times = all.length === 2 ? 'twice' : `${all.length} times`
    return {
      severity: group.conflicting ? 'high' : 'medium',
      years: yearsOf(group.kept),
      field: group.kept.form,
      title: group.conflicting ? `${group.id} appears ${times} with different details` : `${group.id} is listed ${times}`,
      explanation: group.conflicting
        ? 'The copies share a filing number but do not agree with each other.'
        : dates.length > 1
          ? `The copies match, except that the date is written as ${joinWords(dates)}.`
          : 'The copies are identical.',
      handled: group.conflicting ? 'We used the last copy and ignored the others.' : 'We counted it once.',
      action: group.conflicting ? `Check which copy of ${group.id} is correct.` : 'Nothing to do.',
      sources: all.map((filing) => sourceOf(filing, 'filed')),
    }
  })
  return check('duplicates', 'No filing is counted twice', 'Every filing number appears once.', drafts)
}

function revisions({ years }: NormalizedCompany): QualityCheck {
  const drafts = years.flatMap((record): Draft[] => {
    const { filing, superseded } = record
    const before = superseded.at(-1)
    if (!filing || !before) return []
    const change = (field: 'revenue' | 'profit'): string => {
      const [was, now] = [before[field], filing[field]]
      if (!was || !now || was.inr === now.inr) return ''
      return `${field} from ${formatMoney(was.inr)} to ${formatMoney(now.inr)}`
    }
    const changes = [change('revenue'), change('profit')].filter(Boolean)
    const effect = changes.length > 0 ? ` It changed ${joinWords(changes)}.` : ' The amounts did not change.'
    return [
      {
        severity: 'medium',
        years: [record.label],
        field: 'Accounts',
        title: filing.revised ? `${record.label} accounts were revised` : `${record.label} has more than one set of accounts`,
        explanation: filing.revised
          ? `A revised version was filed on ${dateOf(filing)}.${effect}`
          : `Neither version is marked as a revision. The later one is dated ${dateOf(filing)}.${effect}`,
        handled: `We used the ${filing.revised ? 'revised' : 'later'} version and counted the year once.`,
        action: filing.revised
          ? 'If you have used the earlier figures anywhere, update them.'
          : `Confirm which ${record.label} accounts are final.`,
        sources: [...superseded, filing].flatMap((version) => [sourceOf(version, 'revenue'), sourceOf(version, 'profit')]),
      },
    ]
  })
  return check('revisions', 'One set of accounts per year', 'No year has more than one set of accounts.', drafts)
}

function missingFields({ fieldProblems, shapeProblems }: NormalizedCompany): QualityCheck {
  const drafts = shapeProblems.map((problem): Draft => ({
    severity: problem.field === 'record' ? 'medium' : 'low',
    years: [],
    field: problem.field,
    title: `Incomplete entry: ${problem.path}`,
    explanation: problem.message,
    handled: problem.field === 'record' ? 'We skipped it.' : 'We show it as not reported.',
    action: 'Check this entry in the original filings.',
    sources: [],
  }))
  for (const problem of fieldProblems.filter((item) => item.kind === 'missing-field')) {
    drafts.push({
      severity: isAccounts(problem.filing) ? 'high' : 'low',
      years: yearsOf(problem.filing),
      field: problem.field,
      title: `${nameOf(problem.filing)} is missing a value`,
      explanation: problem.message,
      handled: 'We show it as “Not reported” and do not estimate it.',
      action: 'Look up the value in the original filing.',
      sources: [sourceOf(problem.filing, problem.field)],
    })
  }
  return check('missing-fields', 'No values are missing', 'Every filing has the values it should.', drafts)
}

function invalidNumbers({ fieldProblems }: NormalizedCompany): QualityCheck {
  const drafts = fieldProblems
    .filter((item) => item.kind === 'invalid-number' || item.kind === 'invalid-unit')
    .map((problem): Draft => ({
      severity: 'high',
      years: yearsOf(problem.filing),
      field: problem.field,
      title: `${nameOf(problem.filing)} has an unreadable ${problem.field}`,
      explanation: problem.message,
      handled: 'We left the value out rather than guess it.',
      action: 'Check the figure in the original filing.',
      sources: [sourceOf(problem.filing, problem.field)],
    }))
  return check('invalid-numbers', 'Every amount can be read', 'Every amount is a valid number.', drafts)
}

export interface SequenceClue {
  after: Filing
  before: Filing
}

/**
 * Filing numbers normally rise over time, so a number can hint at the real date.
 * Only numbers with the same prefix (S1171, S1190) belong to one series.
 * Returns the filings whose date does not fit between their numbered neighbours.
 */
export function findOutOfSequence(filings: Filing[]): Map<Filing, SequenceClue> {
  const numbered = filings
    .flatMap((filing) => {
      const [, series, digits] = /^(.*?)(\d+)$/.exec(filing.id ?? '') ?? []
      return digits && filing.filed.iso ? [{ filing, series, number: Number(digits), date: filing.filed.iso }] : []
    })
    .sort((a, b) => (a.series ?? '').localeCompare(b.series ?? '') || a.number - b.number)
  const gap = THRESHOLDS.sequenceGapDays
  const clues = new Map<Filing, SequenceClue>()
  numbered.forEach((current, index) => {
    const [previous, next] = [numbered[index - 1], numbered[index + 1]]
    if (!previous || !next || previous.date > next.date) return
    if (previous.series !== current.series || next.series !== current.series) return
    if (daysBetween(current.date, previous.date) > gap || daysBetween(next.date, current.date) > gap) {
      clues.set(current.filing, { after: previous.filing, before: next.filing })
    }
  })
  return clues
}

function loanDates(company: NormalizedCompany, clues: Map<Filing, SequenceClue>): { drafts: Draft[]; used: Set<Filing> } {
  const ofForm = (form: string) => company.filings.filter((filing) => filing.form.toLowerCase() === form)
  const used = new Set<Filing>()
  const drafts = ofForm('loan repaid').flatMap((repaid): Draft[] => {
    const loan = ofForm('loan registered').find(
      (item) => item.raw.lender === repaid.raw.lender && item.raw.amount_inr === repaid.raw.amount_inr,
    )
    if (!loan?.filed.iso || !repaid.filed.iso || repaid.filed.iso >= loan.filed.iso) return []
    used.add(repaid)
    const clue = clues.get(repaid)
    const size = typeof loan.raw.amount_inr === 'number' ? `${formatMoney(loan.raw.amount_inr)} ` : ''
    return [
      {
        severity: 'high',
        years: [],
        field: 'Filing date',
        title: `${size}loan was “repaid” before it was taken`,
        explanation: `The repayment is dated ${dateOf(repaid)}, but the loan was registered on ${dateOf(loan)}. Both dates cannot be right.`,
        handled: 'We kept both dates as filed and do not say whether the loan is still open.',
        ...(clue
          ? {
              possible: `The repayment date is wrong. Its number (${repaid.id ?? ''}) falls between filings from ${dateOf(clue.after)} and ${dateOf(clue.before)}, so it may have been repaid then.`,
            }
          : {}),
        action: 'Ask the lender or the company for the repayment date, and confirm that the loan is closed.',
        sources: [sourceOf(loan, 'filed'), sourceOf(repaid, 'filed')],
      },
    ]
  })
  return { drafts, used }
}

function unusualDelays({ years }: NormalizedCompany): Draft[] {
  const delays = years.flatMap((record) => {
    const original = record.superseded[0] ?? record.filing
    if (!original?.filed.iso) return []
    return [{ record, original, days: daysBetween(`${record.year + 1}-03-31`, original.filed.iso) }]
  })
  if (delays.length < THRESHOLDS.filingDelayMinYears) return []
  const sorted = delays.map((item) => item.days).sort((a, b) => a - b)
  const usual = sorted[Math.floor(sorted.length / 2)] ?? 0
  return delays
    .filter((item) => item.days - usual > THRESHOLDS.filingDelayDays)
    .map(({ record, original, days }) => ({
      severity: 'low',
      years: [record.label],
      field: 'Filing date',
      title: `${record.label} accounts came later than this company’s usual`,
      explanation: `They were filed on ${dateOf(original)}, about ${Math.round((days - usual) / 7)} weeks later in the year than usual.`,
      handled: 'We do not call them late, because this file has no due dates.',
      action: 'Ask the accountant whether a late fee applied.',
      sources: [sourceOf(original, 'filed')],
    }))
}

function dates(company: NormalizedCompany): QualityCheck {
  const clues = findOutOfSequence(company.filings)
  const { drafts, used } = loanDates(company, clues)
  for (const [filing, clue] of clues) {
    if (used.has(filing)) continue
    drafts.push({
      severity: 'medium',
      years: yearsOf(filing),
      field: 'Filing date',
      title: `${nameOf(filing)} has a date out of order`,
      explanation: `It is dated ${dateOf(filing)}, but the filings numbered around it are from ${dateOf(clue.after)} and ${dateOf(clue.before)}.`,
      handled: 'We kept the date as filed.',
      action: 'Check the date on the original filing.',
      sources: [sourceOf(filing, 'filed')],
    })
  }
  for (const { filing, kind, field, message } of company.fieldProblems) {
    if (kind !== 'invalid-date' && kind !== 'invalid-year') continue
    drafts.push({
      severity: 'medium',
      years: yearsOf(filing),
      field,
      title: `${nameOf(filing)} has an unreadable ${kind === 'invalid-date' ? 'date' : 'financial year'}`,
      explanation: message,
      handled: kind === 'invalid-date' ? 'We show the date as not reported.' : 'We left it out of the yearly figures.',
      action: 'Check the original filing.',
      sources: [sourceOf(filing, field)],
    })
  }
  const all = [...company.filings, ...company.duplicates.flatMap((group) => group.dropped)]
  const dayFirst = all.filter((filing) => filing.filed.format === 'day-first')
  if (dayFirst.length > 0) {
    drafts.push({
      severity: 'low',
      years: [...new Set(dayFirst.flatMap(yearsOf))],
      field: 'Filing date',
      title: 'Dates are written in two styles',
      explanation: `${dayFirst.length === 1 ? 'One date is' : `${dayFirst.length} dates are`} written day first, such as ${dayFirst[0]?.filed.original ?? ''}. The others start with the year.`,
      handled: 'We read them as day/month/year, the usual Indian order.',
      action: 'Nothing to do.',
      sources: dayFirst.slice(0, 5).map((filing) => sourceOf(filing, 'filed')),
    })
  }
  drafts.push(...unusualDelays(company))
  return check('dates', 'Dates make sense', 'Every date can be read and is in a sensible order.', drafts)
}

function totals(): QualityCheck {
  return {
    id: 'totals',
    title: 'Totals add up',
    status: 'not-possible',
    detail: 'Not possible here. The filings give revenue and profit only, with no expenses, assets or liabilities to add up.',
    issues: [],
  }
}

function unusualChanges({ years }: NormalizedCompany): QualityCheck {
  const found = years.flatMap((record) =>
    (['revenue', 'profit'] as const).flatMap((metric) => {
      const result = compareWithPriorYear(years, record.year, metric)
      if (result?.change.kind !== 'percent' || Math.abs(result.change.ratio) <= THRESHOLDS.unusualChange) return []
      const { ratio } = result.change
      return [{ record, metric, text: `${metric} ${ratio > 0 ? 'up' : 'down'} ${formatPercent(Math.abs(ratio))} in ${record.label}` }]
    }),
  )
  const shown = found.slice(0, 6)
  const more = found.length - shown.length
  const drafts: Draft[] =
    found.length === 0
      ? []
      : [
          {
            severity: 'low',
            years: [...new Set(found.map((item) => item.record.label))],
            field: 'Revenue and profit',
            title: `${found.length === 1 ? 'One change is' : `${found.length} changes are`} larger than ${formatPercent(THRESHOLDS.unusualChange)}`,
            explanation: `${joinWords(shown.map((item) => item.text)).replace(/^./, (letter) => letter.toUpperCase())}${more > 0 ? `, and ${more} more` : ''}.`,
            handled: 'We show them as filed. Large swings are common while a company is small.',
            action: 'Check that you can explain each one.',
            sources: shown.flatMap(({ record, metric }) => (record.filing ? [sourceOf(record.filing, metric)] : [])),
          },
        ]
  return check('unusual-changes', 'No unusual jumps', `No yearly change is above ${formatPercent(THRESHOLDS.unusualChange)}.`, drafts)
}

function shortPeriods({ years, filings }: NormalizedCompany): QualityCheck {
  const incorporation = filings.find((filing) => filing.form.toLowerCase() === 'incorporation')
  const drafts = years.flatMap((record): Draft[] =>
    record.startedOn && record.status === 'reported'
      ? [
          {
            severity: 'low',
            years: [record.label],
            field: 'Period',
            title: `${record.label} was not a full year`,
            explanation: `The company was registered on ${formatDate(record.startedOn)}, after the financial year had started.`,
            handled: 'We show a warning wherever this year is compared with a full one.',
            action: 'Read growth from this year with care.',
            sources: incorporation ? [sourceOf(incorporation, 'filed')] : [],
          },
        ]
      : [],
  )
  return check('short-periods', 'Years are the same length', 'Nothing suggests that a year was shorter than the others.', drafts)
}

function annualReturns({ years, filings }: NormalizedCompany): QualityCheck {
  const returned = new Set(filings.filter(isAnnualReturn).map((filing) => filing.year))
  const missing = years.filter((record) => !returned.has(record.year))
  const severity: Severity = 'low'
  const names = missing.slice(0, 8).map((record) => record.label)
  const more = missing.length - names.length
  const drafts: Draft[] =
    missing.length === 0
      ? []
      : [
          {
            severity,
            years: missing.map((record) => record.label),
            field: 'Annual return',
            title: `No annual return for ${missing.length} of ${years.length} years`,
            explanation: `This file has none for ${joinWords(names)}${more > 0 ? `, and ${more} more` : ''}.`,
            handled: 'We say they are absent from this file, not that they were never filed. Shareholder numbers for those years are unknown.',
            action: 'Ask the company secretary for copies.',
            sources: [],
          },
        ]
  const passed = years.length === 0 ? 'No accounts to check.' : 'Every year with accounts also has an annual return.'
  return check('annual-returns', 'Annual returns are present', passed, drafts)
}

export function runQualityChecks(company: NormalizedCompany): QualityCheck[] {
  return [
    missingYears(company),
    units(company),
    dates(company),
    duplicates(company),
    revisions(company),
    missingFields(company),
    invalidNumbers(company),
    shortPeriods(company),
    unusualChanges(company),
    annualReturns(company),
    totals(),
  ]
}

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 }

/** All issues, most serious first. Checks are already listed in order of importance. */
export const rankIssues = (checks: QualityCheck[]): QualityIssue[] =>
  checks.flatMap((item) => item.issues).sort((a, b) => RANK[a.severity] - RANK[b.severity])
