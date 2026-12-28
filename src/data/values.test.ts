import { describe, expect, it } from 'vitest'
import { formatExact, formatMoney, formatPercent, formatYear } from './format'
import { financialYearOf, readDate, readFinancialYear, readUnit, toRupees } from './values'

describe('units', () => {
  it('converts every unit to whole rupees', () => {
    expect(toRupees(1840000, 'rupees')).toBe(1840000)
    expect(toRupees(96.4, 'lakhs')).toBe(9640000)
    expect(toRupees(6.38, 'crores')).toBe(63800000)
  })
  it('reads singular, plural and mixed case, and rejects the rest', () => {
    expect(readUnit('Lakh')).toBe('lakhs')
    expect(readUnit('CRORES')).toBe('crores')
    expect(readUnit('millions')).toBeNull()
    expect(readUnit(7)).toBeNull()
  })
})

describe('Indian number formatting', () => {
  it('groups digits the Indian way', () => expect(formatExact(112460000)).toBe('₹11,24,60,000'))
  it('shortens to lakh and crore', () => {
    expect(formatMoney(112460000)).toBe('₹11.25 crore')
    expect(formatMoney(891000)).toBe('₹8.91 lakh')
    expect(formatMoney(300)).toBe('₹300')
  })
  it('rolls over at one crore instead of showing 100 lakh', () => expect(formatMoney(9999900)).toBe('₹1 crore'))
  it('uses a minus sign for negatives', () => expect(formatMoney(-310000)).toBe('−₹3.1 lakh'))
  it('formats percentages and years', () => {
    expect(formatPercent(0.7627)).toBe('76%')
    expect(formatPercent(0.0764)).toBe('7.6%')
    expect(formatYear(1999)).toBe('FY1999-00')
  })
})

describe('dates and years', () => {
  it('reads ISO and day-first dates', () => {
    expect(readDate('2019-10-29')).toMatchObject({ iso: '2019-10-29', format: 'iso' })
    expect(readDate('29/10/2019')).toMatchObject({ iso: '2019-10-29', format: 'day-first' })
  })
  it('rejects impossible dates', () => {
    expect(readDate('2023-02-30').format).toBe('invalid')
    expect(readDate('soon').format).toBe('invalid')
    expect(readDate(null).format).toBe('missing')
  })
  it('reads financial years only when the halves are consecutive', () => {
    expect(readFinancialYear('2023-24')).toBe(2023)
    expect(readFinancialYear('1999-2000')).toBe(1999)
    expect(readFinancialYear('2023-25')).toBeNull()
    expect(readFinancialYear('2023')).toBeNull()
  })
  it('puts dates in the April to March year', () => {
    expect(financialYearOf('2020-03-31')).toBe(2019)
    expect(financialYearOf('2020-04-01')).toBe(2020)
  })
})
