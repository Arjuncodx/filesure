import { Link } from 'react-router'
import type { QualityIssue } from '../../data/types'
import styles from './WatchMini.module.css'

/** Small drawings of the top problems, each linking to its evidence. */
const LABELS: Partial<Record<QualityIssue['check'], string>> = {
  'missing-years': 'A year is missing',
  units: 'A unit looks wrong',
  dates: 'Loan dates clash',
}

function Drawing({ check }: { check: QualityIssue['check'] }) {
  if (check === 'missing-years')
    return (
      <svg viewBox="0 0 64 32" aria-hidden>
        <rect x="1" y="7" width="17" height="18" rx="4" className={styles.solid} />
        <rect x="23.500" y="7" width="17" height="18" rx="4" className={styles.dashed} />
        <rect x="46" y="7" width="17" height="18" rx="4" className={styles.solid} />
      </svg>
    )
  if (check === 'units')
    return (
      <svg viewBox="0 0 64 32" aria-hidden>
        <rect x="6" y="10" width="14" height="20" rx="3" className={styles.solid} />
        <rect x="25" y="27" width="14" height="3" rx="1.500" className={styles.warn} />
        <rect x="44" y="2" width="14" height="28" rx="3" className={styles.solid} />
      </svg>
    )
  return (
    <svg viewBox="0 0 64 32" aria-hidden>
      <path d="M4 16h56" className={styles.line} />
      <circle cx="16" cy="16" r="7" className={styles.warn} />
      <circle cx="48" cy="16" r="7" className={styles.solid} />
      <path d="M40 5H24m5-4-5 4 5 4" className={styles.arrow} />
    </svg>
  )
}

export function WatchMini({ issues }: { issues: QualityIssue[] }) {
  const top = issues.filter((issue) => issue.severity !== 'low').slice(0, 3)
  return (
    <ul className={styles.list}>
      {top.map((issue) => (
        <li key={issue.id}>
          <Link to={`/#${issue.id}`} aria-label={issue.title}>
            <Drawing check={issue.check} />
            <span>{LABELS[issue.check] ?? issue.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
