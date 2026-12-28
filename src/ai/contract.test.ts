import { describe, expect, it } from 'vitest'
import { analysisOf, realJson } from '../test/helpers'
import { buildFacts } from '../narrative/facts'
import { checkAnswer, checkInsights, figuresIn, LIMITS, readRequest, unknownFigures } from './contract'
import { answerByRules, insightsByRules } from './rules'

const analysis = analysisOf(realJson)
const facts = buildFacts(analysis)
const answer = (text: string, fact_ids: string[] = ['sales-2024-25'], extra = {}) => checkAnswer({ answer: text, fact_ids, view: 'none', years: [], ...extra }, facts)

describe('figures in a text', () => {
  it('reads numbers with their units, in English, Tamil and Hindi', () => {
    expect(figuresIn('₹11.25 crore, up 76% in 2024–25')).toEqual(['11.25 crore', '76 %', '2024-25'])
    expect(figuresIn('₹11.25 கோடியாக இருந்தது')).toEqual(['11.25 crore'])
    expect(figuresIn('₹२२.६ लाख')).toEqual(['22.6 lakh'])
  })
})

describe('checking an answer', () => {
  it('accepts figures from the facts it lists', () => {
    expect(answer('Revenue in 2024-25 was ₹11.25 crore.').ok).toBe(true)
  })
  it.each([
    ['an invented figure', 'Revenue was ₹12 crore.'],
    ['the right number with the wrong unit', 'Revenue was ₹11.25 lakh.'],
    ['a figure without its unit', 'Revenue was ₹11.25.'],
    ['a rounded figure', 'Revenue was about ₹11 crore.'],
    ['a real figure from a fact it did not list', 'Profit was ₹1.02 crore.'],
    ['an empty answer', ' '],
  ])('rejects %s', (_, text) => expect(answer(text).ok).toBe(false))
  it('rejects a fact id that was not supplied', () => expect(answer('Revenue rose.', ['made-up']).ok).toBe(false))
  it('ignores years and views it does not know', () => {
    const result = answer('Revenue in 2024-25 was ₹11.25 crore.', ['sales-2024-25'], { view: 'script', years: ['2024-25', '1999-00'] })
    expect(result.ok && result.value).toMatchObject({ view: 'none', years: ['2024-25'] })
  })
  it('needs three insights, each with a source', () => {
    const good = { title: 'Revenue grew', text: 'Revenue in 2024-25 was ₹11.25 crore.', fact_ids: ['sales-2024-25'] }
    expect(checkInsights({ insights: [good, good, good] }, facts).ok).toBe(true)
    expect(checkInsights({ insights: [good, good] }, facts).ok).toBe(false)
    expect(checkInsights({ insights: [good, good, { ...good, fact_ids: [] }] }, facts).ok).toBe(false)
  })
})

describe('checking a request', () => {
  const request = { kind: 'ask', question: 'Hello', history: [], facts: [{ id: 'a', text: 'b' }] }
  it('accepts a normal one', () => expect(readRequest(request)).toEqual(request))
  it.each([
    ['a question that is too long', { ...request, question: 'x'.repeat(LIMITS.question + 1) }],
    ['an empty question', { ...request, question: ' ' }],
    ['no facts', { ...request, facts: [] }],
    ['an unknown kind', { ...request, kind: 'write' }],
    ['a list', []],
  ])('refuses %s', (_, value) => expect(readRequest(value)).toBeNull())
})

describe('the facts', () => {
  it('never state a figure for the missing year', () => {
    expect(facts.filter((fact) => fact.id.endsWith('2020-21')).map((fact) => fact.figure)).toEqual([null])
  })
  it('never compare the doubtful year', () => {
    expect(facts.some((fact) => fact.id.includes('change-2023-24'))).toBe(false)
    expect(facts.find((fact) => fact.id === 'sales-2023-24')?.text).toContain('unit is in doubt')
  })
  it('fit in one request', () => {
    expect(facts.length).toBeLessThanOrEqual(LIMITS.facts)
    expect(Math.max(...facts.map((fact) => fact.text.length))).toBeLessThanOrEqual(LIMITS.factText)
  })
})

describe('answers without AI', () => {
  it.each([
    ['How is revenue growing?', /grew 76%/],
    ['Which years made a loss?', /₹3.1 lakh.*₹22.6 lakh/],
    ['What about 2020-21?', /not reported/],
    ['Compare 2022-23 and 2024-25', /76% more revenue and 89% more profit/],
    ['Compare 2023-24 and 2024-25', /wrong unit/],
    ['Is the loan closed?', /loan from Sample Bank/],
    ['What is wrong with the data?', /2020-21 accounts are missing/],
    ['Who runs the company?', /Meera Joshi and Farah Khan/],
    ['Tell me a joke', /We can answer questions about/],
  ])('%s', (question, expected) => {
    const result = answerByRules(question, analysis, facts)
    expect(result.text).toMatch(expected)
    expect(unknownFigures(result.text, facts)).toEqual([])
  })
  it('gives three insights', () => expect(insightsByRules(analysis, facts)).toHaveLength(3))
})
