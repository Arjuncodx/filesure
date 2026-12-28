import type { CSSProperties } from 'react'
import styles from './Bar.module.css'

export type Tone = 'sales' | 'costs' | 'earlier' | 'profit' | 'loss' | 'warn'

interface Props {
  /** Size as a share of the largest value, 0 to 1. */
  share: number
  tone: Tone
  lying?: boolean
  /** Square corners, for a part that sits inside another bar. */
  flat?: boolean
  className?: string
}

export function Bar({ share, tone, lying = false, flat = false, className = '' }: Props) {
  return <span aria-hidden className={[lying ? styles.row : styles.column, flat && styles.flat, styles[tone], className].filter(Boolean).join(' ')} style={{ '--share': share } as CSSProperties} />
}
