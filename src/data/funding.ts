import { findOutOfSequence } from './quality'
import type { Filing, NormalizedCompany } from './types'

/** Money that came from owners and lenders, read from the filings that record it. */

export type FundingKind = 'capital' | 'shares' | 'loan' | 'repaid'

export interface FundingEntry {
  kind: FundingKind
  /** Always positive. A repayment is money going out. */
  inr: number
  /** Financial year the filing was made in. */
  year: number
  filing: Filing
  dateInDoubt: boolean
}

export interface Funding {
  /** Oldest first, except that a repayment never comes before the loan it repays. */
  entries: FundingEntry[]
  paidIn: number
  borrowed: number
  repaid: number
  raised: number
  sharesIssued: number | null
}

const FORMS: Record<string, [FundingKind, string]> = {
  incorporation: ['capital', 'capital_inr'],
  'share allotment': ['shares', 'raised_inr'],
  'loan registered': ['loan', 'amount_inr'],
  'loan repaid': ['repaid', 'amount_inr'],
}
const isAmount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0

export function fundingOf({ events, filings }: NormalizedCompany): Funding {
  const doubtful = findOutOfSequence(filings)
  const entries = events
    .flatMap(({ filing, year }): FundingEntry[] => {
      const [kind, field] = FORMS[filing.form.toLowerCase()] ?? []
      const inr = field && filing.raw[field]
      return kind && isAmount(inr) ? [{ kind, inr, year, filing, dateInDoubt: doubtful.has(filing) }] : []
    })
    .sort((a, b) => Number(a.kind === 'repaid') - Number(b.kind === 'repaid') || (a.filing.filed.iso ?? '').localeCompare(b.filing.filed.iso ?? ''))
  const sum = (...kinds: FundingKind[]) => entries.filter((entry) => kinds.includes(entry.kind)).reduce((total, entry) => total + entry.inr, 0)
  const shares = entries.filter((entry) => entry.kind === 'shares').map((entry) => entry.filing.raw.shares)
  return {
    entries,
    paidIn: sum('capital', 'shares'),
    borrowed: sum('loan'),
    repaid: sum('repaid'),
    raised: sum('capital', 'shares', 'loan'),
    sharesIssued: shares.length > 0 && shares.every(isAmount) ? shares.reduce((total, count) => total + count, 0) : null,
  }
}

export interface ShareholderCount {
  year: number
  count: number
  filing: Filing
}

/** Number of shareholders in each annual return, oldest first. */
export const shareholdersOf = ({ events }: NormalizedCompany): ShareholderCount[] =>
  events
    .flatMap(({ filing }) => {
      const count = filing.raw.shareholders
      return filing.form.toLowerCase() === 'annual return' && filing.year !== null && isAmount(count) ? [{ year: filing.year, count, filing }] : []
    })
    .sort((a, b) => a.year - b.year)
