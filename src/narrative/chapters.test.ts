import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith, realJson } from '../test/helpers'
import { buildChapters } from './chapters'
import { plainOverview } from './plain'

const titles = (rows: ([number, number] | null)[]) => buildChapters(analysisOf(fileWith(accounts(rows)))).map((chapter) => chapter.title)

describe('chapters', () => {
  it('titles every year of the sample from its figures', () => {
    expect(buildChapters(analysisOf(realJson)).map(({ label, title }) => `${label} ${title}`)).toEqual([
      '2016-17 A start at a loss',
      '2017-18 The first profit',
      '2018-19 Revenue more than doubled',
      '2019-20 Profit turns to loss',
      '2020-21 The missing year',
      '2021-22 Back in profit',
      '2022-23 A big jump in revenue',
      '2023-24 A number that doesn’t fit',
      '2024-25 The biggest year yet',
    ])
  })
  it('never gives a missing year a figure', () => {
    const missing = buildChapters(analysisOf(realJson)).find((chapter) => chapter.year === 2020)
    expect(missing?.figure).toBeNull()
    expect(missing?.sentences.join(' ')).toMatch(/not reported/)
  })
  it('keeps every chapter to two sentences and marks the doubtful loan date', () => {
    const chapters = buildChapters(analysisOf(realJson))
    for (const chapter of chapters) expect(chapter.sentences.length).toBeLessThanOrEqual(2)
    expect(chapters.flatMap((chapter) => chapter.moments).filter((moment) => moment.dateInDoubt)).toHaveLength(1)
  })
  it('works for other histories', () => {
    expect(titles([[100, 10], [90, 8], [91, -2], [80, -4]])).toEqual(['The first accounts', 'Revenue slipped', 'Profit turns to loss', 'Another loss'])
  })
})

describe('plain overview', () => {
  it('skips the doubtful year', () => {
    const plain = plainOverview(analysisOf(realJson))
    expect(plain?.headline).toBe('Revenue grew 76% in two years, and profit grew even faster.')
    expect(plain?.salesChange).toBe('76% more than 2022-23')
    expect(plain?.kept).toBe(9)
  })
  it('says so when profit falls or turns to loss', () => {
    expect(plainOverview(analysisOf(fileWith(accounts([[100, 10], [120, 5]]))))?.headline).toBe('Revenue grew 20% in a year, but profit fell.')
    expect(plainOverview(analysisOf(fileWith(accounts([[100, 10], [120, -5]]))))?.headline).toBe('Revenue grew 20% in a year, and the company made a loss.')
  })
})
