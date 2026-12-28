import type { CSSProperties } from 'react'
import styles from './crystal.module.css'

export type Cut = 'sales' | 'now' | 'solid' | 'profit' | 'loss' | 'warn'

interface Props {
  /** Size as a share of the largest value, 0 to 1. */
  share: number
  cut: Cut
  lying?: boolean
  /** No cut tip, for a part that sits at the base of another crystal. */
  flat?: boolean
  className?: string
}

/** One crystal. The parent sets the full size and hides what slides past its edge. */
export function Crystal({ share, cut, lying = false, flat = false, className = '' }: Props) {
  const shape = lying ? [styles.row, flat && styles.rowFlat] : [styles.column, flat && styles.flat]
  return (
    <span
      aria-hidden
      className={[...shape, styles[cut], className].filter(Boolean).join(' ')}
      style={{ '--share': share } as CSSProperties}
    />
  )
}
