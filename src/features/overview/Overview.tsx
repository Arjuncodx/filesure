import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { memo, useCallback, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMoney } from '../../data/format'
import { summarize } from '../../data/story'
import { buildChapters, type Chapter } from '../../narrative/chapters'
import { buildFindings } from '../../narrative/findings'
import { keptFrom100, plainOverview, plainWords, shortYear, type PlainOverview } from '../../narrative/plain'
import { ExplainButton } from '../assistant/ExplainButton'
import { Insights } from '../assistant/Insights'
import { Pinned } from '../assistant/Pinned'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { Crystal } from '../../shared/viz/Crystal'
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

function Profit({ plain, analysis }: { plain: PlainOverview; analysis: Analysis }) {
  const { record, base } = plain
  if (!record.profit) return null
  const bars = [base, record].filter((item) => item !== null)
  const tallest = Math.max(...bars.map((item) => Math.abs(item.profit?.inr ?? 0)), 1)
  const loss = record.profit.inr < 0
  return (
    <section className={`card ${styles.profit}`} aria-labelledby="profit">
      <div>
        <h2 id="profit">{plain.profitHeadline}</h2>
        <BigMoney inr={Math.abs(record.profit.inr)} className={styles.medium} />
        <p>
          {loss ? 'Lost' : 'Left as profit'} in {shortYear(record.label)}
        </p>
        <ExplainButton analysis={analysis} question={`Explain the ${loss ? 'loss' : 'profit'} in ${shortYear(record.label)}`} />
      </div>
      <div className={styles.pair} aria-hidden>
        {bars.map((item) => (
          <span key={item.year}>
            <strong>{formatMoney(Math.abs(item.profit?.inr ?? 0)).replace(' crore', ' cr')}</strong>
            <i>
              <Crystal share={Math.abs(item.profit?.inr ?? 0) / tallest} cut={(item.profit?.inr ?? 0) < 0 ? 'loss' : item === record ? 'solid' : 'sales'} />
            </i>
            <small>{shortYear(item.label)}</small>
          </span>
        ))}
      </div>
    </section>
  )
}

function Margin({ plain, analysis }: { plain: PlainOverview; analysis: Analysis }) {
  const { record, kept } = plain
  if (kept === null || !record.revenue || !record.profit) return null
  const lost = kept < 0
  return (
    <section className={`card ${styles.margin}`} aria-labelledby="margin">
      <h2 id="margin">
        <strong data-loss={lost}>₹{Math.abs(kept)}</strong> {lost ? 'lost for' : 'kept from'} every ₹100 of sales
      </h2>
      <div className={styles.hundred} data-loss={lost} style={{ '--kept': Math.min(100, Math.abs(kept)) } as CSSProperties} aria-hidden>
        <span />
      </div>
      <p>
        {lost ? 'The exact loss was' : 'Exactly'} {keptFrom100(Math.abs(record.profit.inr / record.revenue.inr))}. The rest went on costs.
      </p>
      <ExplainButton analysis={analysis} question={`What does it mean to keep ₹${Math.abs(kept)} from every ₹100 of sales?`} />
    </section>
  )
}

interface PageProps {
  analysis: Analysis
  ownFile: boolean
  chapters: Chapter[]
  onOpen: (year: number, from: HTMLElement) => void
}

/** Everything except the open story. Memoised, so opening a year never redraws the page behind it. */
const Page = memo(function Page({ analysis, ownFile, chapters, onOpen }: PageProps) {
  const { company, trend, latestYear } = analysis
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const points = useMemo(() => trend.slice(-YEARS_SHOWN), [trend])
  const [asTable, setAsTable] = useState(false)
  const phone = useMedia('(max-width: 899px)')

  const Chart = phone ? YearRows : YearBars
  const serious = findings.filter((finding) => finding.serious)
  const summary = plain ? null : summarize(company, latestYear)

  return (
    <>
      <h1 className="title">
        <Prose>{plain?.headline ?? plainWords(summary?.sentence ?? '')}</Prose>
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
              <li data-key="profit">Part kept as profit</li>
              <li data-key="loss">Loss</li>
            </ul>
          </div>
          <div className={styles.chart}>
            <div className={styles.chartTop}>
              <p>
                {trend.length > points.length ? `The latest ${points.length} of ${trend.length} years. ` : ''}
                {asTable ? 'Every figure in the chart' : 'Tap a year to read its story'}
              </p>
              <ExplainButton analysis={analysis} onDark question="Explain how sales changed over the years" />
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
        {plain && <Profit plain={plain} analysis={analysis} />}
        {plain && <Margin plain={plain} analysis={analysis} />}
        <section className={`card ${styles.watch}`} aria-labelledby="watch">
          <h2 id="watch">{serious.length > 0 ? `${Math.min(3, serious.length)} ${serious.length === 1 ? 'thing' : 'things'} to check` : 'Nothing looks wrong'}</h2>
          <ul>
            {serious.slice(0, 3).map((finding) => (
              <li key={finding.id}>
                <Link to={`/problems#${finding.id}`} aria-label={finding.title}>
                  <ProblemDrawing check={finding.check} />
                  <span>{finding.short}</span>
                  <ChevronRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Insights analysis={analysis} ownFile={ownFile} />
      <Pinned analysis={analysis} />

      <section className={`section ${styles.later}`} aria-labelledby="years">
        <h2 id="years">What happened each year</h2>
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
        <section className={`section ${styles.later}`} aria-labelledby="found">
          <h2 id="found">What looked wrong, and what we did about it</h2>
          <ul className={styles.found}>
            {serious.slice(0, PROBLEMS_SHOWN).map((finding) => (
              <li key={finding.id}>
                <ProblemDrawing check={finding.check} />
                <h3>
                  <Prose>{finding.title}</Prose>
                </h3>
                <p>
                  <Prose>{finding.done}</Prose>
                </p>
              </li>
            ))}
          </ul>
          <Link className="button" to="/problems">
            See all {findings.length} things we found
          </Link>
        </section>
      )}
    </>
  )
})

export function Overview({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const [story, setStory] = useState<{ year: number; from: DOMRect | null }>({ year: chapters.at(-1)?.year ?? 0, from: null })
  const openYear = useCallback((year: number, from: HTMLElement) => setStory({ year, from: from.getBoundingClientRect() }), [])
  return (
    <>
      <Page analysis={analysis} ownFile={ownFile} chapters={chapters} onOpen={openYear} />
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
