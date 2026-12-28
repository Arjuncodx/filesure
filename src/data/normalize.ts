import { THRESHOLDS } from '../config/thresholds'
import { formatCount, formatMoney, formatYear, joinWords } from './format'
import type {
  CompanyEvent,
  DuplicateGroup,
  FieldProblem,
  Filing,
  Money,
  NormalizedCompany,
  UnitSuspicion,
  UnitName,
  ValidDocument,
  ValidFiling,
  YearRecord,
} from './types'
import { financialYearOf, readDate, readFinancialYear, readUnit, RUPEES_PER, toRupees } from './values'

const isForm = (filing: Filing, form: string): boolean => filing.form.toLowerCase() === form
export const isAccounts = (filing: Filing): boolean => isForm(filing, 'accounts')
export const isAnnualReturn = (filing: Filing): boolean => isForm(filing, 'annual return')

const absent = (value: unknown): boolean => value === undefined || value === null || value === ''

function normalizeFiling(source: ValidFiling, problems: FieldProblem[]): Filing {
  const { raw, path, id, form } = source
  const unit = readUnit(raw.unit)
  const filing: Filing = {
    path,
    id,
    form,
    filed: readDate(raw.filed),
    year: readFinancialYear(raw.financial_year),
    yearOriginal: absent(raw.financial_year) ? null : String(raw.financial_year),
    unit,
    unitOriginal: absent(raw.unit) ? null : String(raw.unit),
    revenue: null,
    profit: null,
    revised: typeof raw.note === 'string' && /revis/i.test(raw.note),
    raw,
  }
  const report = (kind: FieldProblem['kind'], field: string, message: string) =>
    problems.push({ filing, kind, field, message })

  if (filing.filed.format === 'missing') report('missing-field', 'filed', 'The filing date is not reported.')
  if (filing.filed.format === 'invalid') {
    report('invalid-date', 'filed', `“${filing.filed.original ?? ''}” is not a date that can be read.`)
  }
  if (filing.yearOriginal !== null && filing.year === null) {
    report('invalid-year', 'financial_year', `“${filing.yearOriginal}” is not a valid financial year.`)
  }
  if (!isAccounts(filing)) return filing

  if (filing.yearOriginal === null) report('missing-field', 'financial_year', 'These accounts do not say which year they cover.')
  if (filing.unitOriginal === null) {
    report('missing-field', 'unit', 'The unit is not reported, so the amounts cannot be read.')
  } else if (unit === null) {
    report('invalid-unit', 'unit', `“${filing.unitOriginal}” is not a known unit, so the amounts cannot be read.`)
  }

  const readMoney = (field: 'revenue' | 'profit'): Money | null => {
    const value = raw[field]
    if (absent(value)) {
      report('missing-field', field, `${field === 'revenue' ? 'Revenue' : 'Profit'} is not reported.`)
      return null
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      report('invalid-number', field, `“${String(value)}” is not a number.`)
      return null
    }
    if (field === 'revenue' && value < 0) {
      report('invalid-number', field, `Revenue is negative (${value}), which is not possible.`)
      return null
    }
    if (unit === null) return null
    return {
      inr: toRupees(value, unit),
      source: { filingId: id, path: `${path}.${field}`, field, original: String(value), unit: filing.unitOriginal },
    }
  }
  filing.revenue = readMoney('revenue')
  filing.profit = readMoney('profit')
  return filing
}

/** Everything except how the date was written, so 29/10/2019 equals 2019-10-29. */
const fingerprint = (filing: Filing): string => {
  const entries = Object.entries(filing.raw).filter(([key]) => key !== 'filed')
  return JSON.stringify([filing.filed.iso, entries.sort(([a], [b]) => a.localeCompare(b))])
}

function removeDuplicates(filings: Filing[]): { unique: Filing[]; duplicates: DuplicateGroup[] } {
  const groups = new Map<string, Filing[]>()
  for (const filing of filings) {
    const key = filing.id === null ? filing.path : `${filing.id}|${filing.form}`
    const group = groups.get(key)
    if (group) group.push(filing)
    else groups.set(key, [filing])
  }
  const duplicates: DuplicateGroup[] = []
  const unique: Filing[] = []
  for (const group of groups.values()) {
    const standard = group.filter((filing) => filing.filed.format === 'iso')
    const kept = standard.at(-1) ?? group.at(-1)
    if (!kept) continue
    unique.push(kept)
    if (group.length > 1) {
      duplicates.push({
        id: kept.id ?? kept.path,
        kept,
        dropped: group.filter((filing) => filing !== kept),
        conflicting: new Set(group.map(fingerprint)).size > 1,
      })
    }
  }
  return { unique, duplicates }
}

/** A revised filing wins; otherwise the one filed last. */
const byAuthority = (a: Filing, b: Filing): number =>
  Number(a.revised) - Number(b.revised) || (a.filed.iso ?? '').localeCompare(b.filed.iso ?? '')

function buildYears(accounts: Filing[], startedOn: string | null): YearRecord[] {
  const byYear = new Map<number, Filing[]>()
  for (const filing of accounts) {
    if (filing.year !== null) byYear.set(filing.year, [...(byYear.get(filing.year) ?? []), filing])
  }
  if (byYear.size === 0) return []
  const reported = [...byYear.keys()].sort((a, b) => a - b)
  const first = reported[0] ?? 0
  const last = reported.at(-1) ?? 0

  return Array.from({ length: last - first + 1 }, (_, index): YearRecord => {
    const year = first + index
    const versions = (byYear.get(year) ?? []).sort(byAuthority)
    const filing = versions.at(-1) ?? null
    const partYear = startedOn !== null && financialYearOf(startedOn) === year && startedOn > `${year}-04-01`
    return {
      year,
      label: formatYear(year),
      status: filing ? 'reported' : 'missing',
      filing,
      superseded: versions.slice(0, -1),
      revenue: filing?.revenue ?? null,
      profit: filing?.profit ?? null,
      unitSuspicion: null,
      startedOn: partYear ? startedOn : null,
    }
  })
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const upper = sorted[middle] ?? 0
  // Geometric midpoint: amounts are compared by scale, not by difference.
  return sorted.length % 2 ? upper : Math.sqrt(upper * (sorted[middle - 1] ?? 0))
}

const timesApart = (a: number, b: number): number => (a > b ? a / b : b / a)

/**
 * Finds a year whose unit is probably mislabelled: far from nearby years as filed,
 * but in line with them under another unit. The filed value is never changed.
 */
export function findUnitSuspicion(years: YearRecord[], year: number): UnitSuspicion | null {
  const usable = years.filter((record) => record.revenue !== null && record.revenue.inr > 0)
  const index = usable.findIndex((record) => record.year === year)
  const record = usable[index]
  const filedUnit = record?.filing?.unit
  if (!record?.revenue || !filedUnit) return null

  const span = THRESHOLDS.unitNeighbours
  const nearby = [...usable.slice(Math.max(0, index - span), index), ...usable.slice(index + 1, index + 1 + span)]
  if (nearby.length < THRESHOLDS.unitMinReferences) return null

  const typical = median(nearby.map((other) => other.revenue?.inr ?? 0))
  const timesOff = timesApart(record.revenue.inr, typical)
  if (timesOff < THRESHOLDS.unitScaleGap) return null

  const candidates = (Object.keys(RUPEES_PER) as UnitName[])
    .filter((unit) => unit !== filedUnit)
    .map((unit) => {
      const factor = RUPEES_PER[unit] / RUPEES_PER[filedUnit]
      const revenueIfLikely = Math.round((record.revenue?.inr ?? 0) * factor)
      return { unit, factor, revenueIfLikely, gap: timesApart(revenueIfLikely, typical) }
    })
    .sort((a, b) => a.gap - b.gap)
  const best = candidates[0]
  if (!best || best.gap > THRESHOLDS.unitPlausibleGap) return null
  return {
    filedUnit,
    likelyUnit: best.unit,
    timesOff,
    revenueIfLikely: best.revenueIfLikely,
    profitIfLikely: record.profit ? Math.round(record.profit.inr * best.factor) : null,
  }
}

const words = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value.trim() : null)
const amount = (value: unknown): string | null =>
  typeof value === 'number' && Number.isFinite(value) ? formatMoney(value) : null

function describeEvent(filing: Filing): string {
  const { raw } = filing
  switch (filing.form.toLowerCase()) {
    case 'incorporation': {
      const directors = Array.isArray(raw.directors) ? raw.directors.filter((name) => typeof name === 'string') : []
      const capital = amount(raw.capital_inr)
      return [
        'Company registered',
        capital && ` with ${capital} of capital`,
        directors.length > 0 && `. Directors: ${joinWords(directors)}`,
      ]
        .filter(Boolean)
        .join('')
    }
    case 'share allotment': {
      const raised = amount(raw.raised_inr)
      const shares = typeof raw.shares === 'number' ? ` by issuing ${formatCount(raw.shares)} new shares` : ''
      return raised ? `Raised ${raised}${shares}` : 'New shares issued; the amount raised is not reported'
    }
    case 'loan registered':
      return `Loan of ${amount(raw.amount_inr) ?? 'an unreported amount'} from ${words(raw.lender) ?? 'an unnamed lender'} registered`
    case 'loan repaid':
      return `Loan of ${amount(raw.amount_inr) ?? 'an unreported amount'} from ${words(raw.lender) ?? 'an unnamed lender'} marked as repaid`
    case 'director left':
      return `${words(raw.name) ?? 'A director (name not reported)'} left the board`
    case 'director joined':
      return `${words(raw.name) ?? 'A director (name not reported)'} joined the board`
    case 'annual return':
      return typeof raw.shareholders === 'number'
        ? `Annual return lists ${formatCount(raw.shareholders)} shareholders`
        : 'Annual return filed; shareholder count not reported'
    default:
      return `${filing.form} filed`
  }
}

function buildEvents(filings: Filing[]): CompanyEvent[] {
  return filings
    .filter((filing) => !isAccounts(filing))
    .flatMap((filing) => {
      const year = filing.year ?? (filing.filed.iso ? financialYearOf(filing.filed.iso) : null)
      return year === null ? [] : [{ filing, year, text: describeEvent(filing) }]
    })
    .sort((a, b) => (a.filing.filed.iso ?? '').localeCompare(b.filing.filed.iso ?? ''))
}

/** Validated document -> rupee amounts, real dates and one record per financial year. */
export function normalize(document: ValidDocument): NormalizedCompany {
  const fieldProblems: FieldProblem[] = []
  const filings = document.filings.map((filing) => normalizeFiling(filing, fieldProblems))
  const { unique, duplicates } = removeDuplicates(filings)
  const startedOn = unique.find((filing) => isForm(filing, 'incorporation'))?.filed.iso ?? null
  const years = buildYears(unique.filter(isAccounts), startedOn)
  return {
    name: document.company,
    note: document.note,
    years: years.map((record) => ({ ...record, unitSuspicion: findUnitSuspicion(years, record.year) })),
    filings: unique,
    events: buildEvents(unique),
    duplicates,
    fieldProblems,
    shapeProblems: document.problems,
  }
}
