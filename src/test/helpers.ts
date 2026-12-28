import { readFileSync } from 'node:fs'
import { analyze, type Analysis } from '../data/analyze'
import type { CheckId, QualityCheck } from '../data/types'

export const realJson = readFileSync('public/data/filings.json', 'utf8')

export function analysisOf(source: string | object): Analysis {
  const result = analyze(typeof source === 'string' ? source : JSON.stringify(source))
  if (!result.ok) throw new Error(`${result.title}: ${result.detail}`)
  return result.analysis
}

/** Accounts for consecutive years from 2015-16, in lakhs. Null leaves the year out. */
export const accounts = (rows: ([number, number] | null)[], start = 2015): Record<string, unknown>[] =>
  rows.flatMap((row, index) => {
    const year = start + index
    if (!row) return []
    return [
      {
        id: `A${100 + index * 10}`,
        form: 'Accounts',
        filed: `${year + 1}-10-20`,
        financial_year: `${year}-${String((year + 1) % 100).padStart(2, '0')}`,
        unit: 'lakhs',
        revenue: row[0],
        profit: row[1],
      },
    ]
  })

export const fileWith = (filings: unknown[]) => ({ company: 'Test Limited', filings })

export function checkOf(filings: unknown[], id: CheckId): QualityCheck {
  const found = analysisOf(fileWith(filings)).checks.find((item) => item.id === id)
  if (!found) throw new Error(`No check called ${id}`)
  return found
}
