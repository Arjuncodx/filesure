import type { CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import styles from './YearBars.module.css'
import { kindOf, salesText, spokenText } from './yearText'

export interface YearChartProps {
  points: TrendPoint[]
  latestYear: number
  /** Called with the element that was pressed, so the story can grow out of it. */
  onOpen: (year: number, from: HTMLElement) => void
}

export const shareOf = (points: TrendPoint[]) => {
  const tallest = Math.max(1, ...points.map((point) => point.revenue ?? 0))
  return (value: number | null) => Math.abs(value ?? 0) / tallest
}

/**
 * Sales as solid blocks, with profit as the green base on the same scale.
 * The depth is drawn with CSS shapes; growing a block only moves it, so nothing is laid out or repainted.
 */
export function YearBars({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.chart}>
      {points.map((point, index) => {
        const kind = kindOf(point)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.year}
            data-kind={kind}
            data-latest={point.year === latestYear}
            aria-label={spokenText(point)}
            style={{ '--sales': share(point.revenue), '--profit': share(point.profit), '--order': index } as CSSProperties}
            onClick={(event) => onOpen(point.year, event.currentTarget)}
          >
            <span className={styles.stage}>
              {kind === 'missing' ? (
                <span className={styles.slot}>
                  No
                  <br />
                  accounts
                </span>
              ) : (
                <>
                  <span className={styles.window}>
                    <span className={styles.block}>
                      <span className={styles.cap} />
                      <span className={styles.side} />
                      <span className={styles.front} />
                    </span>
                    {kind === 'plain' && (
                      <span className={`${styles.block} ${styles.profit}`}>
                        <span className={styles.side} />
                        <span className={styles.front} />
                      </span>
                    )}
                  </span>
                  <span className={styles.track}>
                    <span className={styles.value}>
                      {salesText(point)}
                      {kind === 'doubt' && <b>Unit in doubt</b>}
                      {kind === 'loss' && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
                    </span>
                  </span>
                </>
              )}
            </span>
            <span className={styles.floor}>{kind === 'loss' && <i />}</span>
            <span className={styles.label}>{shortYear(point.label)}</span>
          </button>
        )
      })}
    </div>
  )
}
