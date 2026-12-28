import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import styles from './GlassBars.module.css'
import { shortYear } from './plain'

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelect: (year: number) => void
}

/** The 2D version of the glass scene, drawn to the same scale. Used on phones and without WebGL. */
export default function GlassBars({ points, selectedYear, onSelect }: Props) {
  const tallest = Math.max(1, ...points.map((point) => point.revenue ?? 0))
  const share = (value: number | null) => `${(Math.abs(value ?? 0) / tallest) * 100}%`
  const biggest = Math.max(...points.map((point) => point.revenue ?? 0))
  return (
    <div className={styles.row} role="group" aria-label="Sales by year">
      {points.map((point, index) => {
        const doubt = point.ifLikelyUnit !== null
        const loss = (point.profit ?? 0) < 0
        const text = point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.column}
            style={{ '--order': index } as React.CSSProperties}
            aria-pressed={point.year === selectedYear}
            aria-label={`${point.label}: ${text}${doubt ? ', unit in doubt' : ''}`}
            onClick={() => onSelect(point.year)}
          >
            <span className={styles.stage}>
              {point.missing ? (
                <span className={styles.missing}>
                  <em>No accounts</em>
                </span>
              ) : (
                <span className={styles.slab} data-doubt={doubt} style={{ height: share(point.revenue) }}>
                  {point.revenue === biggest && <strong>{formatMoney(point.revenue).replace(' crore', ' cr')}</strong>}
                  {doubt && <em>Unit in doubt</em>}
                  {!loss && !doubt && <span className={styles.core} style={{ height: point.revenue ? `${((point.profit ?? 0) / point.revenue) * 100}%` : 0 }} />}
                </span>
              )}
            </span>
            <span className={styles.floor} data-loss={loss} data-doubt={doubt} />
            <span className={styles.year}>{shortYear(point.label).slice(-2)}</span>
          </button>
        )
      })}
    </div>
  )
}
