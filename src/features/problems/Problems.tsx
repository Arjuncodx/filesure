import { Check, Minus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { Analysis } from '../../data/analyze'
import { buildFindings, type Finding } from '../../narrative/findings'
import { plainWords } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import { ExplainButton } from '../assistant/ExplainButton'
import { ProblemPicture } from './pictures'
import styles from './Problems.module.css'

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

function Possible({ text }: { text: string }) {
  return (
    <p className="possible">
      <strong>Possible explanation:</strong> <Prose>{text}</Prose>
    </p>
  )
}

function Answers({ finding }: { finding: Finding }) {
  return (
    <dl className={styles.answers}>
      <div>
        <dt>What we did</dt>
        <dd><Prose>{finding.done}</Prose></dd>
      </div>
      <div>
        <dt>What you can do</dt>
        <dd><Prose>{finding.action}</Prose></dd>
      </div>
    </dl>
  )
}

function Serious({ finding, analysis }: { finding: Finding; analysis: Analysis }) {
  return (
    <li id={finding.id} className={`card ${styles.problem}`} data-drawn={finding.picture !== null}>
      {finding.picture && (
        <div className={styles.picture}>
          <ProblemPicture picture={finding.picture} />
        </div>
      )}
      <div className={styles.words}>
        <h2><Prose>{finding.title}</Prose></h2>
        <p><Prose>{finding.meaning}</Prose></p>
        <Answers finding={finding} />
        {finding.possible && <Possible text={finding.possible} />}
        <div>
          <ExplainButton analysis={analysis} question={`Explain this problem: ${finding.title}`} />
          <Sources sources={finding.sources} />
        </div>
      </div>
    </li>
  )
}

export function Problems({ analysis }: { analysis: Analysis }) {
  const { checks } = analysis
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const serious = findings.filter((finding) => finding.serious)
  const main = useLimited(serious)
  const minor = useLimited(findings.filter((finding) => !finding.serious))
  const passed = checks.filter((check) => check.status === 'passed')
  const impossible = checks.filter((check) => check.status === 'not-possible')
  const count = serious.length

  return (
    <>
      <h1 className="title">
        {count === 0 ? 'Nothing in the filings looks wrong' : `${count} ${count === 1 ? 'thing in the filings needs' : 'things in the filings need'} a second look`}
      </h1>
      <p className="lead">We never change what was filed. We show you the problem and what we did about it.</p>

      {main.shown.length > 0 && (
        <ul className={styles.list}>
          {main.shown.map((finding) => (
            <Serious key={finding.id} finding={finding} analysis={analysis} />
          ))}
        </ul>
      )}
      {main.more}

      {minor.shown.length > 0 && (
        <section className="section" aria-labelledby="minor">
          <h2 id="minor">Smaller things to know</h2>
          <div className={styles.minor}>
            {minor.shown.map((finding) => (
              <details key={finding.id} id={finding.id}>
                <summary><Prose>{finding.title}</Prose></summary>
                <p><Prose>{finding.meaning}</Prose></p>
                <Answers finding={finding} />
                {finding.possible && <Possible text={finding.possible} />}
                <Sources sources={finding.sources} />
              </details>
            ))}
          </div>
          {minor.more}
        </section>
      )}

      <section className="section" aria-labelledby="checked">
        <h2 id="checked">What we also checked</h2>
        <ul className={styles.checks}>
          {passed.map((check) => (
            <li key={check.id}>
              <Check size={20} strokeWidth={2.6} aria-hidden />
              <span>
                <strong>{plainWords(check.title)}</strong>
                {plainWords(check.detail)}
              </span>
            </li>
          ))}
          {impossible.map((check) => (
            <li key={check.id} data-status="not-possible">
              <Minus size={20} strokeWidth={2.6} aria-hidden />
              <span>
                <strong>{plainWords(check.title)}</strong>
                {plainWords(check.detail)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
