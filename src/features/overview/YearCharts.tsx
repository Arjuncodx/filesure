import { useEffect, useState, type CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import type { Chapter } from '../../narrative/chapters'
import { keptFrom100, shortYear } from '../../narrative/plain'
import { inUnit, roundStep, unitFor } from './scale'
import styles from './YearCharts.module.css'
import { kindOf, spokenText } from './yearText'

interface Props {
  points: TrendPoint[]
  chapters: Chapter[]
  latestYear: number
  /** Called with the element that was pressed, so the story can grow out of it. */
  onOpen: (year: number, from: HTMLElement) => void
}

/** Bars grow once per visit, not every time the page is opened again. */
let grown = false

const vars = (values: Record<string, number | string>) => values as CSSProperties
const ticksBetween = (low: number, high: number, step: number) => {
  const ticks: number[] = []
  for (let tick = Math.ceil(low / step); tick * step <= high * 1.0001; tick += 1) ticks.push(tick * step)
  return ticks
}

/** The years next to each other whose figures can be trusted, as separate runs. A line is never drawn across a gap. */
function runsOf(points: TrendPoint[]) {
  const runs: number[][] = []
  points.forEach((point, index) => {
    const solid = point.revenue !== null && !point.ifLikelyUnit
    const last = runs.at(-1)
    if (solid && last && last.at(-1) === index - 1) last.push(index)
    else if (solid) runs.push([index])
  })
  return runs.filter((run) => run.length > 1)
}

function HoverCard({ point, title, place, count }: { point: TrendPoint; title: string | undefined; place: number; count: number }) {
  const loss = (point.profit ?? 0) < 0
  return (
    <div className={styles.hover} data-side={place < count / 2 ? 'right' : 'left'} style={vars({ '--at': (place + 0.5) / count })} aria-hidden>
      <p>{shortYear(point.label)}</p>
      <h3>{title}</h3>
      {point.missing ? (
        <p>Sales and profit are not reported.</p>
      ) : (
        <dl>
          <div data-key="sales">
            <dt>Sales</dt>
            <dd>{point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}</dd>
          </div>
          <div data-key={loss ? 'loss' : 'profit'}>
            <dt>{loss ? 'Loss' : 'Profit'}</dt>
            <dd>{point.profit === null ? 'Not reported' : formatMoney(Math.abs(point.profit))}</dd>
          </div>
          {point.margin !== null && (
            <div>
              <dt>{loss ? 'Lost per ₹100' : 'Kept per ₹100'}</dt>
              <dd>{keptFrom100(Math.abs(point.margin))}</dd>
            </div>
          )}
        </dl>
      )}
      {point.ifLikelyUnit && <p className={styles.doubt}>As filed. The unit looks wrong.</p>}
      <small>Click for the full story</small>
    </div>
  )
}

/** Sales on top, profit and loss below, over the same years. */
export function YearCharts({ points, chapters, latestYear, onOpen }: Props) {
  const [active, setActive] = useState<number | null>(null)
  const [grow] = useState(!grown)
  useEffect(() => {
    grown = true
  }, [])

  const sales = points.map((point) => point.revenue ?? 0)
  const profits = points.map((point) => point.profit ?? 0)
  const salesUnit = unitFor(sales)
  const profitUnit = unitFor(profits)

  const salesMax = Math.max(...sales, 1) / salesUnit.size
  const salesStep = roundStep(salesMax, 4)
  const salesTop = Math.ceil(salesMax / salesStep) * salesStep
  const share = (inr: number | null) => Math.max(0, inr ?? 0) / salesUnit.size / salesTop

  const high = Math.max(...profits, 0) / profitUnit.size
  const low = Math.min(...profits, 0) / profitUnit.size
  const range = high - low || 1
  const zero = high / range
  const profitTicks = ticksBetween(low, high, roundStep(range, 3))

  const shown = active === null ? undefined : points[active]
  const enter = (index: number) => () => setActive(index)
  const x = (index: number) => ((index + 0.5) / points.length) * 100
  const y = (index: number) => (1 - share(points[index]?.revenue ?? 0)) * 100
  const years = (
    <div className={styles.years} aria-hidden>
      {points.map((point) => (
        <span key={point.year} data-latest={point.year === latestYear}>
          <i>{shortYear(point.label).slice(0, 2)}</i>
          {shortYear(point.label).slice(2)}
        </span>
      ))}
    </div>
  )

  return (
    <div className={styles.charts} data-grow={grow} data-many={points.length > 9} onPointerLeave={() => setActive(null)}>
      <p className={styles.unit}>In {salesUnit.name}</p>
      <div className={styles.plot} data-chart="sales">
        {ticksBetween(0, salesTop, salesStep).map((tick) => (
          <span key={tick} className={styles.tick} data-zero={tick === 0} style={{ bottom: `${(tick / salesTop) * 100}%` }} aria-hidden>
            <span>{inUnit(tick * salesUnit.size, salesUnit)}</span>
          </span>
        ))}
        <svg className={styles.trend} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {runsOf(points).map((run) => {
            const line = run.map((index) => `${x(index)} ${y(index)}`).join('L')
            return (
              <g key={run[0]}>
                <path className={styles.area} d={`M${line}L${x(run.at(-1) ?? 0)} 100L${x(run[0] ?? 0)} 100Z`} />
                <path className={styles.line} d={`M${line}`} />
              </g>
            )
          })}
        </svg>
        <div className={styles.columns}>
          {points.map((point, index) => {
            const kind = kindOf(point)
            const latest = point.year === latestYear
            return (
              <button
                key={point.year}
                type="button"
                data-kind={kind}
                data-latest={latest}
                data-active={active === index}
                aria-label={spokenText(point)}
                style={vars({ '--share': share(point.revenue), '--order': index })}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && setActive(index)}
                onBlur={() => setActive(null)}
                onClick={(event) => {
                  setActive(null)
                  onOpen(point.year, event.currentTarget)
                }}
              >
                {point.missing ? (
                  <span className={styles.gap}>No accounts</span>
                ) : (
                  <>
                    <span className={styles.bar} />
                    <span className={styles.value}>
                      {kind === 'doubt' ? <em>Unit in doubt</em> : point.revenue === null ? 'Not reported' : inUnit(point.revenue, salesUnit)}
                    </span>
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
      {years}

      <div className={styles.second}>
        <h2>Profit and loss</h2>
        <p className={styles.legend}>
          <span data-key="profit">Profit</span>
          <span data-key="loss">Loss</span>
        </p>
      </div>
      <p className={styles.unit}>In {profitUnit.name}</p>
      <div className={styles.plot} data-chart="profit" aria-hidden>
        {profitTicks.map((tick) => (
          <span key={tick} className={styles.tick} data-zero={tick === 0} style={{ bottom: `${((tick - low) / range) * 100}%` }}>
            <span>{inUnit(tick * profitUnit.size, profitUnit)}</span>
          </span>
        ))}
        <div className={styles.columns}>
          {points.map((point, index) => {
            const profit = point.profit === null ? null : point.profit / profitUnit.size
            return (
              <span
                key={point.year}
                className={styles.half}
                data-kind={kindOf(point)}
                data-latest={point.year === latestYear}
                data-active={active === index}
                style={vars({ '--share': Math.abs(profit ?? 0) / range, '--zero': zero, '--order': index })}
                onPointerEnter={enter(index)}
              >
                {profit !== null && (
                  <span className={styles.stick} data-loss={profit < 0}>
                    <span className={styles.bar} />
                    <span className={styles.value}>{inUnit(point.profit ?? 0, profitUnit)}</span>
                  </span>
                )}
              </span>
            )
          })}
        </div>
      </div>
      {years}
      {shown && active !== null && (
        <HoverCard point={shown} title={chapters.find((chapter) => chapter.year === shown.year)?.title} place={active} count={points.length} />
      )}
    </div>
  )
}
