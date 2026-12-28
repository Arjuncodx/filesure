import type { CheckId } from '../../data/types'
import styles from './ProblemDrawing.module.css'

/** One small drawing per kind of problem, so it can be recognised before it is read. */
export function ProblemDrawing({ check }: { check: CheckId }) {
  return (
    <svg className={styles.drawing} viewBox="0 0 72 40" aria-hidden>
      {check === 'missing-years' ? (
        <>
          <rect x="4" y="16" width="17" height="22" rx="2" className={styles.solid} />
          <rect x="28" y="11" width="16" height="26.500" rx="2" className={styles.gap} />
          <rect x="51" y="5" width="17" height="33" rx="2" className={styles.solid} />
        </>
      ) : check === 'units' ? (
        <>
          <rect x="4" y="12" width="17" height="26" rx="2" className={styles.solid} />
          <rect x="27.500" y="34" width="17" height="4" rx="1.500" className={styles.warn} />
          <rect x="51" y="2" width="17" height="36" rx="2" className={styles.solid} />
        </>
      ) : check === 'dates' ? (
        <>
          <path d="M4 26h64" className={styles.line} />
          <circle cx="18" cy="26" r="7" className={styles.warn} />
          <circle cx="54" cy="26" r="7" className={styles.solid} />
          <path d="M50 11H22m6-5-6 5 6 5" className={styles.line} />
        </>
      ) : check === 'duplicates' ? (
        <>
          <rect x="17" y="3" width="25" height="31" rx="3" className={styles.pale} />
          <rect x="29" y="7" width="25" height="31" rx="3" className={styles.solid} />
          <path d="M35 16h13M35 22h13M35 28h8" className={styles.cut} />
        </>
      ) : check === 'revisions' ? (
        <>
          <rect x="4" y="15" width="19" height="23" rx="2" className={styles.pale} />
          <path d="M30 26h12m-5-5 5 5-5 5" className={styles.line} />
          <rect x="49" y="11" width="19" height="27" rx="2" className={styles.solid} />
        </>
      ) : (
        <>
          <rect x="22" y="3" width="28" height="34" rx="3" className={styles.pale} />
          <path d="M36 12v11" className={styles.line} />
          <circle cx="36" cy="29.500" r="1.800" className={styles.dot} />
        </>
      )}
    </svg>
  )
}
