import type { Analysis } from '../data/analyze'
import { formatFyLong, shortUnits } from '../data/format'
import { buildFilingList } from '../narrative/filingList'
import { buildFindings } from '../narrative/findings'
import { PAGES } from './pages'

export interface Hit {
  kind: 'Page' | 'Year' | 'Filing' | 'Problem'
  title: string
  detail: string
  to: string
}

const MOST = 7

/** Everything the search box can find: pages, years, filings and problems. */
export function searchable(analysis: Analysis): (Hit & { text: string })[] {
  const hits: Hit[] = [
    ...PAGES.map((page): Hit => ({ kind: 'Page', title: page.label, detail: 'Open the page', to: page.to })),
    ...analysis.company.years.toReversed().map((record): Hit => ({
      kind: 'Year',
      title: formatFyLong(record.year),
      detail: record.status === 'missing' ? 'No accounts on file' : 'What happened that year',
      to: `/performance#year-${record.year}`,
    })),
    ...buildFindings(analysis).map((finding): Hit => ({ kind: 'Problem', title: finding.short, detail: 'Data quality', to: `/quality#${finding.id}` })),
    ...buildFilingList(analysis).map((entry): Hit => ({ kind: 'Filing', title: `${entry.id ?? 'No number'}: ${shortUnits(entry.what)}`, detail: entry.date, to: `/filings?q=${encodeURIComponent(entry.id ?? entry.what)}` })),
  ]
  return hits.map((hit) => ({ ...hit, text: `${hit.kind} ${hit.title} ${hit.title.replace('–', '-')} ${hit.detail}`.toLowerCase() }))
}

export function find(all: (Hit & { text: string })[], question: string): Hit[] {
  const words = question.toLowerCase().split(/\s+/).filter(Boolean)
  return words.length === 0 ? [] : all.filter((hit) => words.every((word) => hit.text.includes(word))).slice(0, MOST)
}
