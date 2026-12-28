import type { CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import styles from './Visuals.module.css'

/** One small drawing for each headline figure. The figures themselves are printed beside them. */

/** Sales of every year as small bars. A missing year is an outline, one in doubt is gold. */
export function SalesBars({ points, latest }: { points: TrendPoint[]; latest: number }) {
  const top = Math.max(1, ...points.map((point) => point.revenue ?? 0))
  const step = 112 / points.length
  return (
    <svg className={styles.bars} viewBox="0 0 112 54" aria-hidden>
      {points.map((point, index) => {
        const height = point.revenue === null ? 16 : Math.max(2, (point.revenue / top) * 48)
        const kind = point.revenue === null ? 'missing' : point.ifLikelyUnit ? 'doubt' : point.year === latest ? 'latest' : 'plain'
        return <rect key={point.year} x={index * step + step * 0.14} y={52 - height} width={step * 0.72} height={height} rx="1.5" data-kind={kind} />
      })}
    </svg>
  )
}

/** The two years being compared. A loss hangs below the line. */
export function ProfitPair({ before, now }: { before: number | null; now: number }) {
  const values = before === null ? [now] : [before, now]
  const high = Math.max(0, ...values)
  const range = high - Math.min(0, ...values) || 1
  const zero = 4 + (high / range) * 46
  return (
    <svg className={styles.pair} viewBox="0 0 64 54" aria-hidden>
      {values.map((value, index) => {
        const height = Math.max(2, (Math.abs(value) / range) * 46)
        const isNow = index === values.length - 1
        return <rect key={index} x={isNow ? 36 : 8} y={value < 0 ? zero : zero - height} width="20" height={height} rx="3" data-now={isNow} data-loss={value < 0} />
      })}
      <path d={`M0 ${zero}H64`} />
    </svg>
  )
}

/** A ring standing for ₹100, with the kept part filled in. */
export function KeptRing({ share }: { share: number }) {
  return (
    <svg className={styles.ring} viewBox="0 0 36 36" aria-hidden data-loss={share < 0}>
      <circle cx="18" cy="18" r="15" pathLength="100" />
      <circle cx="18" cy="18" r="15" pathLength="100" style={{ '--part': Math.min(100, Math.abs(share) * 100) } as CSSProperties} />
    </svg>
  )
}
