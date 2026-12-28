import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith, realJson } from '../test/helpers'
import { analyze } from './analyze'
import { summarize } from './story'

const real = analysisOf(realJson)
const record = (year: number) => real.company.years.find((item) => item.year === year)

describe('the FileSure sample', () => {
  it('matches the filings, converted by hand', () => {
    expect(real.company.years.map((year) => [year.label, year.revenue?.inr ?? null, year.profit?.inr ?? null])).toEqual([
      ['FY2016-17', 1840000, -310000],
      ['FY2017-18', 9640000, 410000],
      ['FY2018-19', 21470000, 1820000],
      ['FY2019-20', 19830000, -2260000],
      ['FY2020-21', null, null],
      ['FY2021-22', 41290000, 2980000],
      ['FY2022-23', 63800000, 5400000],
      ['FY2023-24', 891000, 77000],
      ['FY2024-25', 112460000, 10230000],
    ])
  })
  it('keeps the source of every figure', () => {
    expect(record(2024)?.revenue?.source).toEqual({
      filingId: 'S1266',
      path: 'filings[18].revenue',
      field: 'revenue',
      original: '1124.6',
      unit: 'lakhs',
    })
  })
  it('doubts the unit of 2023-24 only, and leaves the figure as filed', () => {
    expect(real.company.years.filter((year) => year.unitSuspicion).map((year) => year.label)).toEqual(['FY2023-24'])
    expect(record(2023)?.unitSuspicion).toMatchObject({ likelyUnit: 'crores', revenueIfLikely: 89100000 })
    expect(record(2023)?.revenue?.inr).toBe(891000)
  })
  it('uses the revised 2021-22 accounts and keeps the original', () => {
    expect(record(2021)?.filing?.id).toBe('S1171')
    expect(record(2021)?.superseded.map((filing) => filing.id)).toEqual(['S1166'])
  })
  it('puts the most serious problems first', () => {
    expect(real.issues.slice(0, 3).map((issue) => issue.check)).toEqual(['missing-years', 'units', 'dates'])
  })
  it('uses the filing number as a clue to the loan repayment date', () => {
    expect(real.issues.find((issue) => issue.check === 'dates')?.possible).toMatch(/15 Dec 2022 and 29 Oct 2023/)
  })
  it('summarises the latest year against a year that can be relied on', () => {
    expect(summarize(real.company, 2024)).toEqual({
      sentence:
        'Tarangini Packaging is growing and profitable: FY2024-25 revenue was ₹11.25 crore, 76% above FY2022-23, and profit rose 89% to ₹1.02 crore.',
      note: 'Compared with FY2022-23 because the FY2023-24 figures look filed in the wrong unit.',
    })
  })
  it('tells one story entry per year', () => {
    expect(real.story.map((entry) => entry.headline)).toMatchInlineSnapshot(`
      [
        "First accounts show a loss",
        "Revenue rose 424% and the company moved from loss to profit",
        "Revenue rose 123% and profit rose 344%",
        "Revenue fell 7.6% and the company moved from profit to loss",
        "No accounts in this file",
        "Revenue rose 108% and the company moved from loss to profit since FY2019-20",
        "Revenue rose 55% and profit rose 81%",
        "Figures look filed in the wrong unit",
        "Revenue rose 76% and profit rose 89% since FY2022-23",
      ]
    `)
  })
})

describe('bad input', () => {
  it.each([
    ['', 'This file is empty'],
    ['{"company": "A", "fil', 'This file isn’t valid JSON'],
    ['[1, 2]', 'This file isn’t laid out as expected'],
    ['null', 'This file isn’t laid out as expected'],
    ['{"company": "A"}', 'There is no filings list in this file'],
    ['{"company": "A", "filings": []}', 'There are no filings yet'],
  ])('%s', (source, title) => expect(analyze(source)).toMatchObject({ ok: false, title }))

  it('survives records of any shape', () => {
    const junk = [null, 4, 'x', [], {}, { form: 3, id: {}, filed: [], unit: {}, revenue: {} }, { form: 'Accounts' }]
    const { company, latestYear, issues } = analysisOf(fileWith([...junk, { form: 'Accounts', financial_year: '2020-21', revenue: 'x' }]))
    expect(company.years).toHaveLength(1)
    expect(latestYear).toBe(2020)
    expect(issues.length).toBeGreaterThan(4)
    expect(summarize(company, latestYear).sentence).toMatch(/not reported/)
  })
  it('handles a file with no accounts', () => {
    const { company } = analysisOf(fileWith([{ id: '1', form: 'Director joined', name: 'A', filed: '2020-01-01' }]))
    expect(summarize(company, null).sentence).toMatch(/no yearly accounts/)
  })
  it('handles thousands of filings quickly', () => {
    const many = Array.from({ length: 10000 }, (_, i) => ({ id: `N${i}`, form: 'Other', filed: '2020-01-01' }))
    const started = performance.now()
    expect(analysisOf(fileWith([...accounts([[1, 1], [2, 1]]), ...many])).company.filings).toHaveLength(10002)
    expect(performance.now() - started).toBeLessThan(3000)
  })
})
