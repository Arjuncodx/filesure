import { describe, expect, it } from 'vitest'
import { accounts, checkOf } from '../test/helpers'

const clean = accounts([[100, 10], [110, 11], [120, 12], [130, 13]])
const edit = (index: number, change: object) => clean.map((filing, i) => (i === index ? { ...filing, ...change } : filing))
const returns = [2015, 2016, 2017, 2018].map((year, i) => ({
  id: `A${105 + i * 10}`,
  form: 'Annual return',
  filed: `${year + 1}-11-20`,
  financial_year: `${year}-${(year + 1) % 100}`,
  shareholders: 2,
}))
const loan = (id: string, form: string, filed: string) => ({ id, form, filed, financial_year: null, lender: 'Bank', amount_inr: 500000 })

describe('each check passes on clean data and fails on bad data', () => {
  it.each([
    ['missing-years', clean, accounts([[100, 10], null, [120, 12]])],
    ['units', clean, edit(1, { revenue: 1.1, profit: 0.11 })],
    ['duplicates', clean, [...clean, clean[1]]],
    ['revisions', clean, [...clean, { ...clean[1], id: 'A999', filed: '2017-12-20', revenue: 111, note: 'Revised' }]],
    ['missing-fields', clean, edit(1, { profit: null })],
    ['invalid-numbers', clean, edit(1, { revenue: 'abc' })],
    ['dates', clean, edit(1, { filed: '2017-13-45' })],
    ['unusual-changes', clean, edit(3, { revenue: 200 })],
    ['short-periods', clean, [{ id: 'A1', form: 'Incorporation', filed: '2015-09-01' }, ...clean]],
    ['annual-returns', [...clean, ...returns], [...clean, ...returns.slice(1)]],
  ] as const)('%s', (id, good, bad) => {
    expect(checkOf([...good], id).status).toBe('passed')
    const failed = checkOf([...bad], id)
    expect(failed.status).toBe('found')
    for (const issue of failed.issues) {
      expect(issue.explanation).not.toBe('')
      expect(issue.handled).not.toBe('')
      expect(issue.action).not.toBe('')
    }
  })

  it('totals: says the check is not possible instead of claiming a pass', () => {
    expect(checkOf(clean, 'totals').status).toBe('not-possible')
  })
})

describe('details', () => {
  it('mixed units at a sensible scale are noted, not alarming', () => {
    const { issues } = checkOf(edit(1, { unit: 'crores', revenue: 1.1, profit: 0.11 }), 'units')
    expect(issues.map((issue) => issue.severity)).toEqual(['low'])
  })
  it('fast but believable growth is not mistaken for a wrong unit', () => {
    expect(checkOf(accounts([[10, 1], [40, 4], [120, 12], [300, 30]]), 'units').status).toBe('passed')
  })
  it('a loan repaid before it was registered is reported', () => {
    const bad = [...clean, loan('B1', 'Loan registered', '2018-01-10'), loan('B2', 'Loan repaid', '2017-01-10')]
    const good = [...clean, loan('B1', 'Loan registered', '2017-01-10'), loan('B2', 'Loan repaid', '2018-01-10')]
    expect(checkOf(bad, 'dates').issues[0]?.title).toMatch(/repaid.*before/)
    expect(checkOf(good, 'dates').status).toBe('passed')
  })
  it('copies that disagree are reported as a conflict', () => {
    const { issues } = checkOf([...clean, { ...clean[1], revenue: 500 }], 'duplicates')
    expect(issues[0]?.severity).toBe('high')
  })
  it('accounts filed much later than usual are mentioned without being called late', () => {
    const { issues } = checkOf(edit(1, { filed: '2018-02-20' }), 'dates')
    expect(issues[0]?.title).toMatch(/later than this company’s usual/)
    expect(issues[0]?.handled).toMatch(/do not call them late/)
  })
})

describe('filing number order', () => {
  const at = (id: string, filed: string) => ({ id, form: 'Other', filed })
  it('flags a date that does not fit its filing number, early or late', () => {
    const early = [at('F1', '2020-01-01'), at('F2', '2016-01-01'), at('F3', '2020-06-01')]
    const late = [at('F1', '2020-01-01'), at('F2', '2024-01-01'), at('F3', '2020-06-01')]
    expect(checkOf(early, 'dates').issues[0]?.title).toMatch(/F2 has a date out of order/)
    expect(checkOf(late, 'dates').issues[0]?.title).toMatch(/F2 has a date out of order/)
  })
  it('accepts dates that rise with the number, even with long gaps', () => {
    expect(checkOf([at('F1', '2015-01-01'), at('F2', '2018-01-01'), at('F3', '2024-01-01')], 'dates').status).toBe('passed')
  })
})

it('does not compare filing numbers from different series', () => {
  const mixed = ['A1:2015-01-01', 'B2:2024-01-01', 'A3:2016-01-01', 'B4:2024-02-01', 'A5:2017-01-01'].map((item) => {
    const [id, filed] = item.split(':')
    return { id, form: 'Other', filed }
  })
  expect(checkOf(mixed, 'dates').status).toBe('passed')
})
