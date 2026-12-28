import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { QualityCheck, QualityIssue, Severity } from '../../data/types'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import styles from './Problems.module.css'

const SEVERITY: Record<Severity, string> = { high: 'Serious', medium: 'Worth knowing', low: 'Minor' }

function Details({ issue }: { issue: QualityIssue }) {
  return (
    <>
      <dl className={styles.parts}>
        <div>
          <dt>What the filings say</dt>
          <dd><Prose>{issue.explanation}</Prose></dd>
        </div>
        <div>
          <dt>How we handled it</dt>
          <dd><Prose>{issue.handled}</Prose></dd>
        </div>
        <div>
          <dt>What you can do</dt>
          <dd><Prose>{issue.action}</Prose></dd>
        </div>
      </dl>
      {issue.possible && (
        <p className={styles.possible}>
          <strong>Possible explanation:</strong> <Prose>{issue.possible}</Prose>
        </p>
      )}
      <Sources sources={issue.sources} />
    </>
  )
}

/** Shows a limited number of items, with a button for the rest. */
function useLimited<Item>(items: Item[]) {
  const [all, setAll] = useState(false)
  const shown = all ? items : items.slice(0, THRESHOLDS.issuesInitial)
  const hidden = items.length - shown.length
  const more = hidden > 0 && (
    <button type="button" className="button" onClick={() => setAll(true)}>
      Show {hidden} more
    </button>
  )
  return { shown, more }
}

export function Problems({ issues, checks }: { issues: QualityIssue[]; checks: QualityCheck[] }) {
  const main = useLimited(issues.filter((issue) => issue.severity !== 'low'))
  const minor = useLimited(issues.filter((issue) => issue.severity === 'low'))
  const passed = checks.filter((check) => check.status === 'passed')
  const impossible = checks.filter((check) => check.status === 'not-possible')

  return (
    <section id="problems" className={styles.section} aria-labelledby="problems-title">
      <h2 id="problems-title">Problems in the data, and how we handled them</h2>
      {main.shown.length > 0 && (
        <ul className={styles.main}>
          {main.shown.map((issue) => (
            <li key={issue.id} id={issue.id} data-severity={issue.severity}>
              <h3>
                <span>
                  <Prose>{issue.title}</Prose>
                </span>
                <span className={styles.severity}>{SEVERITY[issue.severity]}</span>
              </h3>
              <Details issue={issue} />
            </li>
          ))}
        </ul>
      )}
      {main.more}

      {minor.shown.length > 0 && (
        <div className={styles.minor}>
          <h3>Smaller notes</h3>
          {minor.shown.map((issue) => (
            <details key={issue.id} id={issue.id}>
              <summary>{issue.title}</summary>
              <Details issue={issue} />
            </details>
          ))}
          {minor.more}
        </div>
      )}

      <div className={styles.checks}>
        <h3>Also checked</h3>
        <ul>
          {passed.map((check) => (
            <li key={check.id}>
              <Check size={18} aria-hidden />
              <span>
                <strong>{check.title}.</strong> Passed. {check.detail}
              </span>
            </li>
          ))}
          {impossible.map((check) => (
            <li key={check.id} data-status="not-possible">
              <Minus size={18} aria-hidden />
              <span>
                <strong>{check.title}.</strong> {check.detail}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
