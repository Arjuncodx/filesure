import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith } from '../test/helpers'
import { compareAmounts, compareMargins, compareWithLastReliableYear, compareWithPriorYear, marginOf } from './derive'

const yearsOf = (rows: ([number, number] | null)[], extra: unknown[] = []) =>
  analysisOf(fileWith([...extra, ...accounts(rows)])).company.years

describe('comparing two amounts', () => {
  it('gives amount, percentage and direction', () => {
    expect(compareAmounts(150, 100)).toEqual({ kind: 'percent', amount: 50, ratio: 0.5, direction: 'up' })
    expect(compareAmounts(80, 100)).toMatchObject({ ratio: -0.2, direction: 'down' })
  })
  it('missing previous value: no change shown', () => {
    expect(compareAmounts(100, null)).toEqual({ kind: 'none', reason: 'No prior year data' })
  })
  it('missing current value: not reported', () => {
    expect(compareAmounts(null, 100)).toEqual({ kind: 'none', reason: 'Not reported' })
  })
  it('zero previous value: absolute change only', () => {
    const change = compareAmounts(100, 0)
    expect(change).toMatchObject({ kind: 'absolute', amount: 100 })
    expect(change).not.toHaveProperty('ratio')
  })
  it.each([
    [410000, -310000, 'Moved from loss to profit'],
    [-100000, -1300000, 'Loss narrowed by ₹12 lakh'],
    [-1300000, -100000, 'Loss widened by ₹12 lakh'],
    [0, -100000, 'Moved from loss to break-even'],
    [-5, -5, 'Loss unchanged'],
  ])('negative previous value (%i from %i): described, never a percentage', (now, before, text) => {
    const change = compareAmounts(now, before)
    expect(change).toMatchObject({ kind: 'described', text })
    expect(change).not.toHaveProperty('ratio')
  })
  it('a profit that becomes a loss is described too', () => {
    expect(compareAmounts(-2260000, 1820000)).toMatchObject({ kind: 'described', text: 'Moved from profit to loss' })
  })
})

describe('comparing years', () => {
  it('does not call a two-year gap year-over-year, and names both years', () => {
    const years = yearsOf([[100, 10], null, [150, 20]])
    expect(compareWithPriorYear(years, 2017, 'revenue')?.change).toEqual({ kind: 'none', reason: 'No prior year data' })
    expect(compareWithLastReliableYear(years, 2017, 'revenue')).toMatchObject({
      from: 'FY2015-16',
      to: 'FY2017-18',
      consecutive: false,
      change: { kind: 'percent', ratio: 0.5 },
    })
  })
  it('warns when the earlier period was shorter', () => {
    const start = { id: 'A1', form: 'Incorporation', filed: '2015-09-01', financial_year: null }
    const years = yearsOf([[100, 10], [150, 20], [160, 20]], [start])
    expect(compareWithPriorYear(years, 2016, 'revenue')?.warnings).toHaveLength(1)
    expect(compareWithPriorYear(years, 2017, 'revenue')?.warnings).toHaveLength(0)
  })
  it('withholds changes that depend on a doubtful unit, in both directions', () => {
    const years = yearsOf([[100, 10], [120, 12], [1.4, 0.14], [160, 16], [180, 18]])
    expect(compareWithPriorYear(years, 2017, 'revenue')?.change.kind).toBe('withheld')
    expect(compareWithPriorYear(years, 2018, 'revenue')?.change.kind).toBe('withheld')
    expect(compareWithLastReliableYear(years, 2018, 'revenue')?.from).toBe('FY2016-17')
  })
})

describe('profit margin', () => {
  it('is not available when revenue is zero or missing', () => {
    const [zero] = yearsOf([[0, -5]])
    expect(marginOf(zero)).toBeNull()
    expect(marginOf(undefined)).toBeNull()
  })
  it('changes in percentage points', () => {
    const margins = compareMargins(yearsOf([[100, 10], [100, 12.5]]), 2016)
    expect(margins?.points).toBeCloseTo(2.5)
  })
})
