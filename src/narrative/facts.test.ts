import { describe, expect, it } from 'vitest'
import { analysisOf, realJson } from '../test/helpers'
import { buildFacts } from './facts'

const facts = buildFacts(analysisOf(realJson))
const cites = (id: string) => facts.find((fact) => fact.id === id)?.sources.map((source) => source.id)

describe('the filings a fact cites', () => {
  it('names one filing for a figure of one year', () => {
    expect(cites('sales-2024-25')).toEqual(['S1266'])
  })
  it('names both filings when two years are compared', () => {
    expect(cites('sales-change-2024-25')).toEqual(['S1266', 'S1204'])
    expect(cites('profit-change-2024-25')).toEqual(['S1266', 'S1204'])
  })
  it('names the loan and its repayment when their dates do not add up', () => {
    const loan = facts.find((fact) => fact.id.startsWith('problem') && /paid back before/.test(fact.label))
    expect(loan?.sources.map((source) => source.id).sort()).toEqual(['S1102', 'S1190'])
  })
  it('names none for a year with no accounts', () => {
    expect(cites('missing-2020-21')).toEqual([])
  })
})
