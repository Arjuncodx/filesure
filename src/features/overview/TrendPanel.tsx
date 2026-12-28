import { lazy, Suspense, useCallback, useState } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatMargin, formatMoney, formatYear, joinWords } from '../../data/format'
import { trendOption } from './trendOption'
import styles from './TrendPanel.module.css'

// ECharts is most of the download, so the figures and story appear without waiting for it.
const Chart = lazy(() => import('../../shared/chart/Chart').then((module) => ({ default: module.Chart })))

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelectYear: (year: number) => void
}

function describe(points: TrendPoint[]): string {
  const known = points.filter((point) => point.revenue !== null && !point.ifLikelyUnit)
  const [first, last] = [known[0], known.at(-1)]
  if (!first || !last) return 'Revenue and net profit by financial year. No amounts are reported.'
  const losses = points.filter((point) => (point.profit ?? 0) < 0).map((point) => point.label)
  return `Revenue and net profit by financial year. Revenue went from ${formatMoney(first.revenue ?? 0)} in ${first.label} to ${formatMoney(last.revenue ?? 0)} in ${last.label}.${losses.length > 0 ? ` Losses in ${joinWords(losses)}.` : ''} Choose Table for every figure.`
}

function TrendTable({ points }: { points: TrendPoint[] }) {
  return (
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Revenue and profit table">
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Revenue</th>
            <th scope="col">Net profit</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {point.label}
                {point.ifLikelyUnit && <span className={styles.doubt}>Unit in doubt</span>}
              </th>
              <td>{point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}</td>
              <td data-loss={(point.profit ?? 0) < 0}>
                {point.profit === null ? 'Not reported' : formatMoney(point.profit)}
              </td>
              <td>{point.margin === null ? 'Not available' : formatMargin(point.margin)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TrendPanel({ points, selectedYear, onSelectYear }: Props) {
  const [asTable, setAsTable] = useState(false)
  const [showLikelyUnit, setShowLikelyUnit] = useState(false)
  const doubtful = points.filter((point) => point.ifLikelyUnit)
  const build = useCallback(
    (width: number) => trendOption({ points, selectedYear, showLikelyUnit, width }),
    [points, selectedYear, showLikelyUnit],
  )
  const pick = useCallback(
    (index: number) => {
      const point = points[index]
      if (point) onSelectYear(point.year)
    },
    [points, onSelectYear],
  )

  return (
    <section className={styles.panel} aria-labelledby="trend-title">
      <div className={styles.top}>
        <h2 id="trend-title">Revenue and profit</h2>
        <div className={styles.switch} role="group" aria-label="Show as">
          <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
            Chart
          </button>
          <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
            Table
          </button>
        </div>
      </div>
      {asTable ? (
        <TrendTable points={points} />
      ) : (
        <>
          <Suspense fallback={<p className={styles.chart}>Drawing the chart…</p>}>
            <Chart className={styles.chart} build={build} label={describe(points)} onPick={pick} />
          </Suspense>
          {doubtful.length > 0 && (
            <label className={styles.option}>
              <input
                type="checkbox"
                checked={showLikelyUnit}
                onChange={(event) => setShowLikelyUnit(event.target.checked)}
              />
              <span>
                Outline {doubtful.length === 1 ? formatYear(doubtful[0]?.year ?? 0) : 'doubtful years'} as if filed in{' '}
                {doubtful[0]?.ifLikelyUnit?.unit} (possible, not confirmed)
              </span>
            </label>
          )}
        </>
      )}
    </section>
  )
}
