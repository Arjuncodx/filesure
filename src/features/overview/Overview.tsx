import { memo, useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import type { TrendPoint } from '../../data/chart'
import { growthRate, isReliable, marginOf } from '../../data/derive'
import { formatDate, formatFy, formatFyLong, formatMargin, formatPercent, formatShort } from '../../data/format'
import { fundingOf, shareholdersOf } from '../../data/funding'
import { summarize } from '../../data/story'
import { buildChapters, type Chapter } from '../../narrative/chapters'
import { buildFilingList } from '../../narrative/filingList'
import { buildFindings } from '../../narrative/findings'
import { amountKpi, fundingKpi, marginKpi, shareholdersKpi, type Period } from '../../narrative/period'
import { plainOverview, plainWords } from '../../narrative/plain'
import { Donut, ProfitChart, RevenueChart } from '../../shared/charts'
import { Dots, MiniGauge, Ring, SparkBars, SparkLine, SplitBar } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, Panel, Switch } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { ExplainButton } from '../assistant/ExplainButton'
import { Pinned } from '../assistant/Pinned'
import styles from './Overview.module.css'
import { YearDialog } from './YearDialog'

/** The chart stays readable up to this many years. Older ones are on the Financial Performance page. */
const YEARS_SHOWN = 12
type Range = 'all' | '5' | '3'

function TrendTable({ points }: { points: TrendPoint[] }) {
  const cell = (inr: number | null) => (
    <td data-num data-none={inr === null} data-loss={(inr ?? 0) < 0}>
      {inr === null ? 'Not reported' : formatShort(inr)}
    </td>
  )
  return (
    <div className={kit.scroll} tabIndex={0} role="region" aria-label="Every year as a table">
      <table className={kit.table}>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col" data-num>Revenue</th>
            <th scope="col" data-num>Profit</th>
            <th scope="col" data-num>Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {formatFyLong(point.year)} {point.ifLikelyUnit && <span className={kit.badge} data-tone="warn">Unit in doubt</span>}
              </th>
              {cell(point.revenue)}
              {cell(point.profit)}
              <td data-num data-none={point.margin === null} data-loss={(point.margin ?? 0) < 0}>
                {point.margin === null ? 'Not reported' : formatMargin(point.margin)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Kpis({ analysis, period }: { analysis: Analysis; period: Period }) {
  const points = analysis.trend.filter((point) => point.year <= period.now.year).slice(-7)
  const margin = marginOf(period.now)
  const funding = fundingOf(analysis.company)
  const holders = shareholdersOf(analysis.company).at(-1)?.count ?? 0
  // The smallest round gauge that fits this margin.
  const top = [0.2, 0.5, 1].find((limit) => (margin ?? 0) <= limit) ?? 1
  return (
    <KpiRow count={5}>
      <KpiCard kpi={amountKpi(period, 'revenue')}>
        <SparkBars values={points.map((point) => point.revenue)} />
      </KpiCard>
      <KpiCard kpi={amountKpi(period, 'profit')}>
        <SparkLine values={points.map((point) => (point.ifLikelyUnit ? null : point.profit))} />
      </KpiCard>
      <KpiCard kpi={marginKpi(period)}>{margin !== null && <MiniGauge share={margin / top} title={`Gauge from 0% to ${top * 100}%`} />}</KpiCard>
      <KpiCard kpi={fundingKpi(analysis)}>
        <SplitBar parts={[{ inr: funding.paidIn, color: '#c85a32' }, { inr: funding.borrowed, color: '#3f3e46' }]} />
      </KpiCard>
      <KpiCard kpi={shareholdersKpi(analysis)}>
        <Dots count={holders} of={holders} />
      </KpiCard>
    </KpiRow>
  )
}

function FundingPanel({ analysis }: { analysis: Analysis }) {
  const { entries, raised } = fundingOf(analysis.company)
  if (raised === 0) return null
  const amount = (kind: string) => entries.filter((entry) => entry.kind === kind).reduce((sum, entry) => sum + entry.inr, 0)
  const slices = [
    { name: 'New shares', inr: amount('shares'), tone: 'copper' as const, color: '#c85a32' },
    { name: 'Bank loan', inr: amount('loan'), tone: 'slate' as const, color: '#3f3e46' },
    { name: 'Starting capital', inr: amount('capital'), tone: 'bronze' as const, color: '#8f3d1e' },
  ].filter((slice) => slice.inr > 0)
  return (
    <Panel id="funding" title="Where the money came from" sub="Every share and loan filing so far">
      <div className={styles.donut}>
        <Donut slices={slices} middle={formatShort(raised)} caption="raised" />
        <dl>
          {slices.map((slice) => (
            <div key={slice.name}>
              <dt style={{ color: slice.color }}>
                <span>{slice.name}</span>
              </dt>
              <dd>{formatShort(slice.inr)}</dd>
              <dd>{formatPercent(slice.inr / raised)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  )
}

function StoryPanel({ chapters, headline }: { chapters: Chapter[]; headline: string | null }) {
  return (
    <Panel id="story" title="Financial Story">
      {headline && (
        <p className={styles.lead} aria-hidden>
          <Prose>{headline}</Prose>
        </p>
      )}
      <ol className={styles.story}>
        {chapters
          .toReversed()
          .slice(0, 5)
          .map((chapter) => (
            <li key={chapter.year} data-tone={chapter.tone}>
              <Link to={`/performance#year-${chapter.year}`}>
                {formatFyLong(chapter.year)}: {chapter.title}
              </Link>
              <p>
                <Prose>{chapter.sentences[0] ?? ''}</Prose>
              </p>
            </li>
          ))}
      </ol>
      <Link to="/performance" className={kit.more}>
        Every year
      </Link>
    </Panel>
  )
}

function FilingsPanel({ analysis }: { analysis: Analysis }) {
  const entries = useMemo(() => buildFilingList(analysis), [analysis])
  return (
    <Panel id="filing-history" title="Filing History">
      <div className={kit.scroll} tabIndex={0} role="region" aria-label="Latest filings">
        <table className={`${kit.table} ${styles.tight}`}>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Type</th>
              <th scope="col">Filed on</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {entries.slice(0, 8).map((entry) => {
              const note = entry.notes.find((item) => item.tone === 'warn') ?? entry.notes[0]
              return (
                <tr key={entry.key}>
                  <td>{entry.year ? formatFy(Number(entry.year.slice(0, 4))) : <span className="sr-only">No year</span>}</td>
                  <td>
                    <Link to={`/filings?q=${encodeURIComponent(entry.id ?? entry.form)}`}>{entry.form}</Link>
                  </td>
                  <td>{entry.iso ? formatDate(entry.iso) : 'Not reported'}</td>
                  <td>
                    <span className={kit.badge} data-tone={note ? (note.tone === 'warn' ? 'warn' : 'accent') : 'plain'}>
                      {note?.short ?? 'As filed'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Link to="/filings" className={kit.more}>
        {entries.length === 1 ? 'See the record' : `All ${entries.length} records`}
      </Link>
    </Panel>
  )
}

function QualityPanel({ analysis }: { analysis: Analysis }) {
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const { years } = analysis.company
  const clear = years.filter(isReliable).length
  return (
    <Panel
      id="data-quality"
      title="Data Quality"
      tools={
        years.length > 0 && (
          <span className={kit.badge}>
            <Ring share={clear / years.length} size={14} width={2.5} />
            {clear} of {years.length} years usable
          </span>
        )
      }
    >
      {findings.length === 0 ? (
        <p>Nothing in the filings looks wrong.</p>
      ) : (
        <ul className={kit.rows}>
          {findings.slice(0, 5).map((finding) => (
            <li key={finding.id}>
              <Link to={`/quality#${finding.id}`} data-tone={finding.serious ? 'bad' : 'warn'}>
                <span>
                  <strong>{finding.short}</strong>
                  <small>
                    <Prose>{finding.done}</Prose>
                  </small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link to="/quality" className={kit.more}>
        Every check
      </Link>
    </Panel>
  )
}

interface PageProps {
  analysis: Analysis
  period: Period | null
  chapters: Chapter[]
  onOpen: (year: number, from: Element) => void
}

function Charts({ analysis, period, onOpen }: { analysis: Analysis; period: Period; onOpen: PageProps['onOpen'] }) {
  const { trend, company } = analysis
  const [range, setRange] = useState<Range>('all')
  const [asTable, setAsTable] = useState(false)
  const points = useMemo(() => trend.slice(range === 'all' ? -YEARS_SHOWN : -Number(range)), [trend, range])
  const growth = growthRate(company.years.filter((record) => record.year >= (points[0]?.year ?? 0)))
  const [first, last] = [points[0], points.at(-1)]
  const sub: ReactNode = growth
    ? `${formatPercent(growth.rate)} a year on average, ${formatFy(growth.from.year)} to ${formatFy(growth.to.year)}`
    : first && last && `${formatFyLong(first.year)} to ${formatFyLong(last.year)}`
  return (
    <div className={kit.grid}>
      <Panel
        id="revenue-trend"
        title={`Revenue by year${trend.length > points.length && range === 'all' ? `: latest ${points.length} of ${trend.length}` : ''}`}
        sub={sub}
        tools={
          <>
            <ExplainButton analysis={analysis} question="Explain how revenue changed over the years" />
            <Switch
              label="Years shown"
              value={range}
              onChange={setRange}
              options={[['all', 'All'], ...(trend.length > 5 ? ([['5', '5Y']] as [Range, string][]) : []), ...(trend.length > 3 ? ([['3', '3Y']] as [Range, string][]) : [])]}
            />
            <Switch label="Show as" value={asTable ? 'table' : 'chart'} onChange={(value) => setAsTable(value === 'table')} options={[['chart', 'Chart'], ['table', 'Table']]} />
          </>
        }
      >
        {asTable ? <TrendTable points={range === 'all' ? trend : points} /> : <RevenueChart points={points} current={period.now.year} height="26rem" fill onOpen={onOpen} />}
      </Panel>
      <div className={kit.stack}>
        <Panel id="profit-trend" title="Profit and margin by year">
          <ProfitChart points={points} height="10rem" marginHeight="5.5rem" />
        </Panel>
        <FundingPanel analysis={analysis} />
      </div>
    </div>
  )
}

/** Everything except the open story. Memoised, so opening a year never redraws the page behind it. */
const Page = memo(function Page({ analysis, period, chapters, onOpen }: PageProps) {
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const headline = plain?.headline ?? plainWords(summarize(analysis.company, analysis.latestYear).sentence)
  return (
    <>
      <h1 className="sr-only">Overview: {headline}</h1>
      {period ? (
        <>
          <Kpis analysis={analysis} period={period} />
          <Charts analysis={analysis} period={period} onOpen={onOpen} />
        </>
      ) : (
        <p className={styles.none}>{headline}</p>
      )}
      <div className={`${kit.grid} ${styles.bottom}`}>
        <StoryPanel chapters={chapters} headline={period && headline} />
        <FilingsPanel analysis={analysis} />
        <QualityPanel analysis={analysis} />
      </div>
      <Pinned analysis={analysis} />
    </>
  )
})

export function Overview({ analysis, period }: { analysis: Analysis; period: Period | null }) {
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const [story, setStory] = useState<{ year: number; from: DOMRect | null }>({ year: chapters.at(-1)?.year ?? 0, from: null })
  const openYear = useCallback((year: number, from: Element) => setStory({ year, from: from.getBoundingClientRect() }), [])
  return (
    <>
      <Page analysis={analysis} period={period} chapters={chapters} onOpen={openYear} />
      <YearDialog chapters={chapters} year={story.year} from={story.from} onChange={(year) => setStory({ ...story, year })} onClose={() => setStory({ ...story, from: null })} />
    </>
  )
}
