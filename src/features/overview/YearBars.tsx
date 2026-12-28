import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import { Crystal } from '../../shared/viz/Crystal'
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

/** Sales as cut crystals, with profit as the white base on the same scale and a loss hanging below the floor. */
export function YearBars({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.chart}>
      {points.map((point) => {
        const kind = kindOf(point)
        const sales = share(point.revenue)
        const cut = kind === 'doubt' ? 'warn' : point.year === latestYear ? 'now' : 'sales'
        return (
          <button
            key={point.year}
            type="button"
            className={styles.year}
            data-kind={kind}
            data-latest={point.year === latestYear}
            aria-label={spokenText(point)}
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
                    <Crystal share={sales} cut={cut} />
                    {kind === 'plain' && <Crystal share={share(point.profit)} cut="profit" flat className={styles.profit} />}
                  </span>
                  <span className={styles.value} style={{ transform: `translateY(${(1 - sales) * 100}%)` }}>
                    <span>
                      {salesText(point)}
                      {kind === 'doubt' && <b>Unit in doubt</b>}
                      {kind === 'loss' && <b>Lost {formatMoney(Math.abs(point.profit ?? 0))}</b>}
                    </span>
                  </span>
                </>
              )}
            </span>
            <span className={styles.floor}>
              {kind === 'loss' && (
                <span style={{ height: `max(5px, calc(var(--room) * ${share(point.profit)}))` }}>
                  <Crystal share={1} cut="loss" flat />
                </span>
              )}
            </span>
            <span className={styles.label}>{shortYear(point.label)}</span>
          </button>
        )
      })}
    </div>
  )
}
