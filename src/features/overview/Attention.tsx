import { TriangleAlert } from 'lucide-react'
import type { QualityIssue } from '../../data/types'
import { Prose } from '../../shared/ui/Prose'
import styles from './Attention.module.css'

/** Up to three of the most serious issues, each linking to its evidence further down. */
export function Attention({ issues }: { issues: QualityIssue[] }) {
  const top = issues.filter((issue) => issue.severity !== 'low').slice(0, 3)
  return (
    <section className={styles.panel} aria-labelledby="attention-title">
      <h2 id="attention-title">
        {top.length > 0 && <TriangleAlert size={20} aria-hidden />}
        Needs attention
      </h2>
      {top.length === 0 ? (
        <p className={styles.clear}>No serious problems were found in these filings.</p>
      ) : (
        <ol>
          {top.map((issue) => (
            <li key={issue.id}>
              <h3><Prose>{issue.title}</Prose></h3>
              <p><Prose>{issue.explanation}</Prose></p>
              <a href={`#${issue.id}`} aria-label={`See how we handled it: ${issue.title}`}>
                See how we handled it
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
