import { formatMoney } from '../../data/format'
import styles from './Columns.module.css'
import { Crystal, type Cut } from './Crystal'

export interface ColumnItem {
  label: string
  /** Null when not reported. It is drawn as an empty slot, never as zero. */
  inr: number | null
  cut?: Cut
  /** Profit drawn as the base of the column; a loss hangs below the floor. Same scale as the column. */
  profit?: number | null
  doubt?: boolean
}

const short = (inr: number) => formatMoney(inr).replace(' crore', ' cr')

/** A few crystals side by side on one scale, each with its figure printed on top. */
export function Columns({ items, height = '9.5rem', scale = 1 }: { items: ColumnItem[]; height?: string; scale?: number }) {
  const tallest = Math.max(scale, ...items.map((item) => Math.abs(item.inr ?? 0)))
  return (
    <div className={styles.columns} data-few={items.length < 4}>
      {items.map((item) => {
        const share = Math.abs(item.inr ?? 0) / tallest
        const profitShare = Math.min(1, Math.abs(item.profit ?? 0) / tallest)
        const loss = (item.profit ?? 0) < 0
        return (
          <div key={item.label} data-doubt={item.doubt === true}>
            <span className={styles.stage} style={{ height }} data-missing={item.inr === null}>
              {item.inr === null ? (
                <span>Missing</span>
              ) : (
                <>
                  <span className={styles.window}>
                    <Crystal share={share} cut={item.cut ?? (item.doubt ? 'warn' : 'sales')} />
                    {!loss && profitShare > 0 && <Crystal share={profitShare} cut="solid" flat className={styles.base} />}
                  </span>
                  <span className={styles.value} style={{ transform: `translateY(${(1 - share) * 100}%)` }}>
                    <strong>{short(item.inr)}</strong>
                  </span>
                </>
              )}
            </span>
            {loss && (
              <span className={styles.loss} style={{ height: `max(6px, calc(${height} * ${profitShare}))` }}>
                <Crystal share={1} cut="loss" flat />
              </span>
            )}
            <span className={styles.label}>{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}
