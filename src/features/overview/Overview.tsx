import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { memo, useCallback, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMargin, formatMoney } from '../../data/format'
import { summarize } from '../../data/story'
import type { CheckId } from '../../data/types'
import { buildChapters, type Chapter } from '../../narrative/chapters'
import { plainOverview, shortYear, type PlainOverview } from '../../narrative/plain'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { useMedia } from '../../shared/ui/useMedia'
import styles from './Overview.module.css'
import { ProblemDrawing } from './ProblemDrawing'
import { TrendTable } from './TrendTable'
import { YearBars } from './YearBars'
import { YearDialog } from './YearDialog'
import { YearRows } from './YearRows'

/** The chart stays readable up to this many years. Older ones are on the Year by year page. */
const YEARS_SHOWN = 12
const PROBLEMS_SHOWN = 5

const SHORT: Partial<Record<CheckId, string>> = {
  'missing-years': 'A year is missing',
  units: 'A unit looks wrong',
  dates: 'Dates don’t add up',
  duplicates: 'A filing is listed twice',
  revisions: 'Accounts were revised',
}

function Change({ text }: { text: string | null }) {
  if (!text) return null
  const down = text.includes('less')
  const Icon = down ? ArrowDownRight : ArrowUpRight
  return (
    <p className={styles.change} data-down={down}>
      <Icon size={19} strokeWidth={2.6} aria-hidden />
      {text}
    </p>
  )
}

function Profit({ plain }: { plain: PlainOverview }) {
  const { record, base } = plain
  if (!record.profit) return null
  const bars = [base, record].filter((item) => item !== null)
  const tallest = Math.max(...bars.map((item) => Math.abs(item.profit?.inr ?? 0)), 1)
  const loss = record.profit.inr < 0
  return (
    <section className={`card ${styles.profit}`} aria-labelledby="profit">
      <div>
        <h2 id="profit">{loss ? 'Loss' : 'Profit'}</h2>
        <BigMoney inr={Math.abs(record.profit.inr)} className={styles.medium} />
        <Change text={plain.profitChange} />
      </div>
      <div className={styles.pair} aria-hidden>
        {bars.map((item) => (
          <span key={item.year} data-now={item === record} data-loss={(item.profit?.inr ?? 0) < 0}>
            <i style={{ '--share': Math.abs(item.profit?.inr ?? 0) / tallest } as CSSProperties} />
            <small>{shortYear(item.label)}</small>
          </span>
        ))}
      </div>
    </section>
  )
}

function Margin({ plain }: { plain: PlainOverview }) {
  const { record, kept } = plain
  if (kept === null || !record.revenue || !record.profit) return null
  const lost = kept < 0
  return (
    <section className={`card ${styles.margin}`} aria-labelledby="margin">
      <h2 id="margin">
        {lost ? 'Loses' : 'Keeps'} <strong data-loss={lost}>₹{Math.abs(kept)}</strong> {lost ? 'for' : 'of'} every ₹100 it earns
      </h2>
      <div className={styles.hundred} data-loss={lost} style={{ '--kept': Math.min(100, Math.abs(kept)) } as CSSProperties} aria-hidden>
        <span />
      </div>
      <p>Profit margin {formatMargin(record.profit.inr / record.revenue.inr)}</p>
    </section>
  )
}

interface PageProps {
  analysis: Analysis
  chapters: Chapter[]
  onOpen: (year: number, from: HTMLElement) => void
}

/** Everything except the open story. Memoised, so opening a year never redraws the page behind it. */
const Page = memo(function Page({ analysis, chapters, onOpen }: PageProps) {
  const { company, trend, issues, latestYear } = analysis
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const points = useMemo(() => trend.slice(-YEARS_SHOWN), [trend])
  const [asTable, setAsTable] = useState(false)
  const phone = useMedia('(max-width: 899px)')

  const Chart = phone ? YearRows : YearBars
  const serious = issues.filter((issue) => issue.severity !== 'low')
  const summary = plain ? null : summarize(company, latestYear)

  return (
    <>
      <h1 className={styles.headline}>
        <Prose>{plain?.headline ?? summary?.sentence ?? ''}</Prose>
      </h1>

      {trend.length > 0 && (
        <section className={styles.hero} aria-label="Sales by year">
          <div className={styles.lead}>
            {plain?.record.revenue && (
              <div>
                <h2>Sales in {shortYear(plain.record.label)}</h2>
                <BigMoney inr={plain.record.revenue.inr} className={styles.huge} />
                <Change text={plain.salesChange} />
              </div>
            )}
            <ul className={styles.legend} aria-label="Colours in the chart">
              <li data-key="sales">Sales</li>
              <li data-key="profit">Profit, part of sales</li>
              <li data-key="loss">Loss</li>
            </ul>
          </div>
          <div className={styles.chart}>
            <div className={styles.chartTop}>
              <p>
                {trend.length > points.length ? `The latest ${points.length} of ${trend.length} years. ` : ''}
                {asTable ? 'Every figure in the chart' : 'Choose a year to read its story'}
              </p>
              <div className={styles.switch} role="group" aria-label="Show as">
                <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
                  Chart
                </button>
                <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
                  Table
                </button>
              </div>
            </div>
            {asTable ? <TrendTable points={trend} /> : <Chart points={points} latestYear={latestYear ?? 0} onOpen={onOpen} />}
          </div>
        </section>
      )}

      <div className={styles.cards}>
        {plain && <Profit plain={plain} />}
        {plain && <Margin plain={plain} />}
        <section className={`card ${styles.watch}`} aria-labelledby="watch">
          <h2 id="watch">{serious.length > 0 ? 'Watch out for' : 'No serious problems found'}</h2>
          <ul>
            {serious.slice(0, 3).map((issue) => (
              <li key={issue.id}>
                <Link to={`/problems#${issue.id}`} aria-label={issue.title}>
                  <ProblemDrawing check={issue.check} />
                  <span>{SHORT[issue.check] ?? issue.title}</span>
                  <ChevronRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={styles.section} aria-labelledby="years">
        <h2 id="years">What happened, year by year</h2>
        <ol className={styles.years} style={{ '--rows': Math.ceil(Math.min(chapters.length, YEARS_SHOWN) / 3) } as CSSProperties}>
          {chapters.slice(-YEARS_SHOWN).map((chapter) => (
            <li key={chapter.year}>
              <button type="button" data-tone={chapter.tone} onClick={(event) => onOpen(chapter.year, event.currentTarget)}>
                <span>{chapter.label}</span>
                <strong>{chapter.title}</strong>
                <em>
                  {chapter.figure
                    ? `${chapter.figure.label} ${formatMoney(chapter.figure.inr)}${chapter.record?.unitSuspicion ? ', unit in doubt' : ''}`
                    : chapter.record
                      ? 'Not reported'
                      : ''}
                </em>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {serious.length > 0 && (
        <section className={styles.section} aria-labelledby="found">
          <h2 id="found">What looked wrong, and what we did</h2>
          <ul className={styles.found}>
            {serious.slice(0, PROBLEMS_SHOWN).map((issue) => (
              <li key={issue.id}>
                <ProblemDrawing check={issue.check} />
                <h3>
                  <Prose>{issue.title}</Prose>
                </h3>
                <p>
                  <Prose>{issue.handled}</Prose>
                </p>
              </li>
            ))}
          </ul>
          <Link className="button" to="/problems">
            See all {issues.length} findings
          </Link>
        </section>
      )}
    </>
  )
})

export function Overview({ analysis }: { analysis: Analysis }) {
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const [story, setStory] = useState<{ year: number; from: DOMRect | null }>({ year: chapters.at(-1)?.year ?? 0, from: null })
  const openYear = useCallback((year: number, from: HTMLElement) => setStory({ year, from: from.getBoundingClientRect() }), [])
  return (
    <>
      <Page analysis={analysis} chapters={chapters} onOpen={openYear} />
      <YearDialog
        chapters={chapters}
        year={story.year}
        from={story.from}
        onChange={(year) => setStory({ ...story, year })}
        onClose={() => setStory({ ...story, from: null })}
      />
    </>
  )
}
