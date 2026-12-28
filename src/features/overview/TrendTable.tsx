import type { TrendPoint } from '../../data/chart'
import { formatMargin, formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import styles from './TrendTable.module.css'

/** Every figure behind the chart. */
export function TrendTable({ points }: { points: TrendPoint[] }) {
  return (
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Sales and profit table">
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Sales</th>
            <th scope="col">Profit</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {shortYear(point.label)}
                {point.ifLikelyUnit && <small>Unit in doubt</small>}
              </th>
              <td>{point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}</td>
              <td data-loss={(point.profit ?? 0) < 0}>{point.profit === null ? 'Not reported' : formatMoney(point.profit)}</td>
              <td>{point.margin === null ? 'Not available' : formatMargin(point.margin)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
