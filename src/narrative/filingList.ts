import type { Analysis } from '../data/analyze'
import { formatDate, formatMoney, formatYear } from '../data/format'
import { findOutOfSequence } from '../data/quality'
import type { Filing } from '../data/types'
import { meaningOf, momentText } from './moments'
import { shortYear } from './plain'

/** Every filing in the file, including repeated copies and replaced versions, in plain words. */
export interface FilingEntry {
  key: string
  id: string | null
  form: string
  meaning: string | null
  what: string
  /** Null when the date is missing or cannot be read. */
  iso: string | null
  date: string
  year: string | null
  figures: { name: string; text: string; loss: boolean }[]
  notes: { text: string; short: string; tone: 'warn' | 'plain' }[]
  /** Lower-case text the search looks through. */
  search: string
}

export function buildFilingList({ company }: Analysis): FilingEntry[] {
  const doubtful = findOutOfSequence(company.filings)
  const texts = new Map(company.events.map((event) => [event.filing, momentText(event)]))
  const replaced = new Set(company.years.flatMap((record) => record.superseded))
  const unitDoubt = new Set(company.years.flatMap((record) => (record.unitSuspicion && record.filing ? [record.filing] : [])))
  const copies = company.duplicates.flatMap((group) => group.dropped)

  const entry = (filing: Filing, copy: boolean): FilingEntry => {
    const { revenue, profit } = filing
    const year = filing.year === null ? null : shortYear(formatYear(filing.year))
    const figures = [
      ...(revenue ? [{ name: 'Revenue', text: formatMoney(revenue.inr), loss: false }] : []),
      ...(profit ? [{ name: profit.inr < 0 ? 'Loss' : 'Profit', text: formatMoney(Math.abs(profit.inr)), loss: profit.inr < 0 }] : []),
    ]
    const notes: FilingEntry['notes'] = [
      ...(copy ? [{ text: 'Repeated copy, not counted', short: 'Copy', tone: 'warn' as const }] : []),
      ...(replaced.has(filing) ? [{ text: 'Replaced by a later version', short: 'Replaced', tone: 'plain' as const }] : []),
      ...(filing.revised ? [{ text: 'Corrected version', short: 'Corrected', tone: 'plain' as const }] : []),
      ...(unitDoubt.has(filing) ? [{ text: 'Unit in doubt', short: 'Check unit', tone: 'warn' as const }] : []),
      ...(doubtful.has(filing) ? [{ text: 'Date looks wrong', short: 'Check date', tone: 'warn' as const }] : []),
    ]
    const what = texts.get(filing) ?? (year ? `Accounts for ${year}` : filing.form)
    const date = filing.filed.iso ? formatDate(filing.filed.iso) : 'Date not reported'
    return {
      key: filing.path,
      id: filing.id,
      form: filing.form,
      meaning: meaningOf(filing),
      what,
      iso: filing.filed.iso,
      date,
      year,
      figures,
      notes,
      search: [filing.id, filing.form, what, date, year, ...figures.flatMap((figure) => [figure.name, figure.text]), ...notes.map((note) => note.text)].join(' ').toLowerCase(),
    }
  }
  return [...company.filings.map((filing) => entry(filing, false)), ...copies.map((filing) => entry(filing, true))].sort((a, b) => (b.iso ?? '').localeCompare(a.iso ?? ''))
}
