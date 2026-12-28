import type { ReactNode } from 'react'
import styles from './StatusMessage.module.css'

interface Props {
  title: string
  detail?: string
  fileName?: string | null
  busy?: boolean
  children?: ReactNode
}

/** Loading, empty and error states. */
export function StatusMessage({ title, detail, fileName, busy = false, children }: Props) {
  return (
    <section className={styles.message} role={busy ? 'status' : 'alert'} aria-busy={busy}>
      {fileName && <p className={styles.file}>{fileName}</p>}
      <h2>{title}</h2>
      {detail && <p>{detail}</p>}
      {children}
    </section>
  )
}
