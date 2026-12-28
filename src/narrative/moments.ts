import { formatCount, formatMoney, joinWords } from '../data/format'
import type { CompanyEvent, Filing } from '../data/types'

/** Everyday wording for filings that are not accounts. Falls back to the data layer's wording if a value is missing. */

const money = (value: unknown): string | null => (typeof value === 'number' && Number.isFinite(value) ? formatMoney(value) : null)
const name = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value.trim() : null)

export function momentText({ filing, text }: CompanyEvent): string {
  const { raw } = filing
  const amount = money(raw.amount_inr)
  const lender = name(raw.lender)
  switch (filing.form.toLowerCase()) {
    case 'incorporation': {
      const people = Array.isArray(raw.directors) ? raw.directors.flatMap((person) => name(person) ?? []) : []
      const start = money(raw.capital_inr)
      return `The company began${start ? ` with ${start}` : ''}${people.length > 0 ? `, run by ${joinWords(people)}` : ''}`
    }
    case 'share allotment': {
      const raised = money(raw.raised_inr)
      return raised ? `Raised ${raised} by selling ${typeof raw.shares === 'number' ? `${formatCount(raw.shares)} ` : ''}new shares` : text
    }
    case 'loan registered':
      return amount && lender ? `A ${amount} loan from ${lender} was put on record` : text
    case 'loan repaid':
      return amount && lender ? `The ${amount} loan from ${lender} was marked as paid back` : text
    case 'director left':
      return name(raw.name) ? `${name(raw.name) ?? ''} stopped being a director` : text
    case 'director joined':
      return name(raw.name) ? `${name(raw.name) ?? ''} became a director` : text
    case 'annual return':
      return typeof raw.shareholders === 'number' ? `The yearly list of owners shows ${formatCount(raw.shareholders)} shareholders` : text
    default:
      return text
  }
}

/** What each kind of filing is, in one sentence. */
const MEANINGS: Record<string, string> = {
  accounts: 'The yearly report of revenue and profit.',
  incorporation: 'The paper that creates a company.',
  'annual return': 'The yearly list of who owns and runs the company.',
  'share allotment': 'New shares given to people in return for money.',
  'loan registered': 'A record that the company’s property backs a loan.',
  'loan repaid': 'A record that a loan has been paid back.',
  'director joined': 'A new person now helps run the company.',
  'director left': 'A person no longer runs the company.',
}
export const meaningOf = (filing: Filing): string | null => MEANINGS[filing.form.toLowerCase()] ?? null
