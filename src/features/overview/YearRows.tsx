import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import { Crystal } from '../../shared/viz/Crystal'
import { shareOf, type YearChartProps } from './YearBars'
import styles from './YearRows.module.css'
import { kindOf, salesText, spokenText } from './yearText'

/** The phone version: one row per year, so every sales figure is printed in full. */
export function YearRows({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.rows}>
      {points.map((point) => {
        const kind = kindOf(point)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.row}
            data-kind={kind}
            aria-label={spokenText(point)}
            onClick={(event) => onOpen(point.year, event.currentTarget)}
          >
            <span className={styles.label}>{shortYear(point.label)}</span>
            <span className={styles.track}>
              {kind !== 'missing' && (
                <Crystal lying share={share(point.revenue)} cut={kind === 'doubt' ? 'warn' : point.year === latestYear ? 'now' : 'sales'} />
              )}
              {kind === 'plain' && <Crystal lying flat share={share(point.profit)} cut="profit" className={styles.profit} />}
              {kind === 'loss' && <Crystal lying flat share={share(point.profit)} cut="loss" className={styles.profit} />}
            </span>
            <span className={styles.value}>
              {salesText(point)}
              {kind === 'loss' && <b>Lost {formatMoney(Math.abs(point.profit ?? 0))}</b>}
              {kind === 'doubt' && <b>Unit in doubt</b>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
