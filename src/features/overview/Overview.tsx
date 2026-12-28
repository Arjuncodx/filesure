import { ArrowDown, ArrowUp, ChartNoAxesColumn, ChevronRight, Coins, PiggyBank, type LucideIcon } from 'lucide-react'
import { memo, useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { marginOf } from '../../data/derive'
import { formatMoney } from '../../data/format'
import { summarize } from '../../data/story'
import { buildChapters, type Chapter } from '../../narrative/chapters'
import { buildFindings } from '../../narrative/findings'
import { keptFrom100, plainOverview, plainWords, shortYear, type PlainOverview } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import { ExplainButton } from '../assistant/ExplainButton'
import { Pinned } from '../assistant/Pinned'
import styles from './Overview.module.css'
import { ProblemDrawing } from './ProblemDrawing'
import { TrendTable } from './TrendTable'
import { KeptRing, ProfitPair, SalesBars } from './Visuals'
import { YearCharts } from './YearCharts'
import { YearDialog } from './YearDialog'

/** The chart stays readable up to this many years. Older ones are on the Year by year page. */
const YEARS_SHOWN = 12

/** "76% more than 2022-23" as a marked change and what it is measured against. */
function Change({ text }: { text: string | null }) {
  const [, amount, way, base] = /^(\S+) (more|less) than (.+)$/.exec(text ?? '') ?? []
  if (!amount) return null
  const Icon = way === 'less' ? ArrowDown : ArrowUp
  return (
    <p className={styles.change}>
      <b data-down={way === 'less'}>
        <Icon size={13} strokeWidth={2.6} aria-hidden />
        {amount}
        <span className="sr-only"> {way}</span>
      </b>
      <span>vs {base}</span>
    </p>
  )
}

function Figure({ id, title, Icon, tone, value, loss = false, picture, children }: { id: string; title: string; Icon: LucideIcon; tone: 'green' | 'gold' | 'mint'; value: string; loss?: boolean; picture: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.figure} data-tone={tone} aria-labelledby={id}>
      <h2 id={id}>
        <span>
          <Icon size={19} strokeWidth={1.9} aria-hidden />
        </span>
        {title}
      </h2>
      <p className={styles.amount} data-loss={loss}>
        {value}
      </p>
      {children}
      <span className={styles.picture}>{picture}</span>
    </section>
  )
}

function Figures({ plain, analysis }: { plain: PlainOverview; analysis: Analysis }) {
  const { record, base } = plain
  const margin = marginOf(record)
  const marginBefore = base && marginOf(base)
  const profit = record.profit?.inr ?? null
  return (
    <div className={styles.figures}>
      {record.revenue && (
        <Figure id="sales" title={`Sales in ${shortYear(record.label)}`} Icon={Coins} tone="green" value={formatMoney(record.revenue.inr)} picture={<SalesBars points={analysis.trend.slice(-YEARS_SHOWN)} latest={record.year} />}>
          <Change text={plain.salesChange} />
        </Figure>
      )}
      {profit !== null && (
        <Figure id="profit" title={profit < 0 ? 'Loss' : 'Profit'} Icon={ChartNoAxesColumn} tone="gold" value={formatMoney(Math.abs(profit))} loss={profit < 0} picture={<ProfitPair before={base?.profit?.inr ?? null} now={profit} />}>
          <Change text={plain.profitChange} />
        </Figure>
      )}
      {margin !== null && (
        <Figure id="margin" title={`${margin < 0 ? 'Lost for' : 'Kept from'} every ₹100`} Icon={PiggyBank} tone="mint" value={keptFrom100(Math.abs(margin))} loss={margin < 0} picture={<KeptRing share={margin} />}>
          {base && marginBefore !== null && (
            <p className={styles.change}>
              <span>
                {marginBefore < 0 ? 'Lost ' : 'Was '}
                {keptFrom100(Math.abs(marginBefore))} in {shortYear(base.label)}
              </span>
            </p>
          )}
        </Figure>
      )}
    </div>
  )
}

interface PageProps {
  analysis: Analysis
  chapters: Chapter[]
  onOpen: (year: number, from: HTMLElement) => void
}

/** Everything except the open story. Memoised, so opening a year never redraws the page behind it. */
const Page = memo(function Page({ analysis, chapters, onOpen }: PageProps) {
  const { company, trend, latestYear } = analysis
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const points = useMemo(() => trend.slice(-YEARS_SHOWN), [trend])
  const [asTable, setAsTable] = useState(false)
  const toCheck = findings.filter((finding) => finding.serious).slice(0, 3)
  const summary = plain ? null : summarize(company, latestYear)

  return (
    <>
      <h1 className={styles.headline}>
        <Prose>{plain?.headline ?? plainWords(summary?.sentence ?? '')}</Prose>
      </h1>
      {plain && <Figures plain={plain} analysis={analysis} />}

      <div className={styles.grid} data-alone={trend.length === 0}>
        {trend.length > 0 && (
          <section className={`card ${styles.chart}`} aria-labelledby="by-year">
            <div className={styles.chartTop}>
              <div>
                <h2 id="by-year">Sales by year</h2>
                {trend.length > points.length && !asTable && (
                  <p>
                    The latest {points.length} of {trend.length} years
                  </p>
                )}
              </div>
              <ExplainButton analysis={analysis} question="Explain how sales changed over the years" />
              <div className={styles.switch} role="group" aria-label="Show as">
                <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
                  Chart
                </button>
                <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
                  Table
                </button>
              </div>
            </div>
            {asTable ? <TrendTable points={trend} /> : <YearCharts points={points} chapters={chapters} latestYear={plain?.record.year ?? latestYear ?? 0} onOpen={onOpen} />}
          </section>
        )}

        <section className={`card ${styles.check}`} aria-labelledby="check">
          <h2 id="check">{toCheck.length > 0 ? `${toCheck.length} ${toCheck.length === 1 ? 'thing' : 'things'} to check` : 'Nothing looks wrong'}</h2>
          <ul>
            {toCheck.map((finding) => (
              <li key={finding.id}>
                <Link to={`/problems#${finding.id}`} aria-label={finding.title}>
                  <span className={styles.drawing}>
                    <ProblemDrawing check={finding.check} />
                  </span>
                  <strong>{finding.short}</strong>
                  <ChevronRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Pinned analysis={analysis} />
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
