import type { CSSProperties } from 'react'
import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import { shareOf, type YearChartProps } from './YearBars'
import styles from './YearRows.module.css'
import { kindOf, salesText, spokenText } from './yearText'

/** The phone version: one row per year, so every sales figure is printed in full. */
export function YearRows({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.rows}>
      {points.map((point, index) => {
        const kind = kindOf(point)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.row}
            data-kind={kind}
            data-latest={point.year === latestYear}
            aria-label={spokenText(point)}
            style={{ '--sales': share(point.revenue), '--profit': share(point.profit), '--order': index } as CSSProperties}
            onClick={(event) => onOpen(point.year, event.currentTarget)}
          >
            <span className={styles.label}>{shortYear(point.label)}</span>
            <span className={styles.track}>
              <span className={styles.sales} />
              {kind !== 'missing' && kind !== 'doubt' && <span className={styles.profit} />}
            </span>
            <span className={styles.value}>
              {salesText(point)}
              {kind === 'loss' && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
              {kind === 'doubt' && <b>Unit in doubt</b>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
