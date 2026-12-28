import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith, realJson } from '../test/helpers'
import { buildFindings } from './findings'

const findings = buildFindings(analysisOf(realJson))
const drawn = (kind: string) => findings.find((finding) => finding.picture?.kind === kind)?.picture

describe('findings from the sample filings', () => {
  it('draws the missing year as a gap, never as zero', () => {
    expect(drawn('gap')).toMatchObject({ years: [{}, { inr: 19830000 }, { label: '2020-21', inr: null, missing: true }, { inr: 41290000 }, {}] })
  })
  it('keeps the doubtful figure as filed beside what it may have meant', () => {
    expect(drawn('unit')).toMatchObject({ unit: 'crores', bars: [{}, {}, { label: '2023-24', inr: 891000, ifLikely: 89100000 }, {}] })
  })
  it('shows both loan dates and the likely span', () => {
    expect(drawn('loan')).toMatchObject({ amount: '₹1.2 crore', repaid: '2019-06-30', recorded: '2020-01-20' })
  })
  it('shows the revised figures before and after', () => {
    expect(drawn('revised')).toMatchObject({ rows: [{ before: 40290000, after: 41290000 }, { before: 3150000, after: 2980000 }] })
  })
  it('uses one word for revenue and keeps every issue', () => {
    const text = findings.flatMap((finding) => [finding.title, finding.meaning, finding.done, finding.action, finding.possible ?? '']).join(' ')
    expect(text).not.toMatch(/\bsales\b|turnover/i)
    expect(findings).toHaveLength(analysisOf(realJson).issues.length)
  })
})

it('says nothing about a clean file that has nothing serious in it', () => {
  const clean = buildFindings(analysisOf(fileWith(accounts([[100, 10], [110, 11], [120, 12]]))))
  expect(clean.filter((finding) => finding.serious)).toEqual([])
})
