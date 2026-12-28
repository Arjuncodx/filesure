import { Link } from 'react-router'
import type { Answer } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { formatFy, formatShort, shortUnits } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { compareYears } from '../../narrative/compare'
import type { Fact } from '../../narrative/facts'
import { shortYear } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import styles from './AnswerView.module.css'

const MOST_YEARS = 5

/** One measure as a row of bars. Revenue and profit each get their own scale. */
function Bars({ name, records, metric }: { name: string; records: YearRecord[]; metric: 'revenue' | 'profit' }) {
  const largest = Math.max(1, ...records.map((record) => Math.abs(record[metric]?.inr ?? 0)))
  return (
    <div className={styles.bars}>
      <h3>{name}</h3>
      <dl>
        {records.map((record) => {
          const inr = record[metric]?.inr ?? null
          return (
            <div key={record.year}>
              <dt>{formatFy(record.year)}</dt>
              <dd aria-hidden>
                {inr !== null && <i data-metric={metric} data-loss={inr < 0} data-doubt={record.unitSuspicion !== null} style={{ width: `${(Math.abs(inr) / largest) * 100}%` }} />}
              </dd>
              <dd data-loss={(inr ?? 0) < 0}>{inr === null ? 'Not reported' : formatShort(inr)}</dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

/** The years an answer draws as bars. The AI only chooses which years and which kind of picture. */
function yearsDrawn(answer: Answer, analysis: Analysis): YearRecord[] {
  const { years } = analysis.company
  const records = years.filter((record) => answer.years.includes(shortYear(record.label)))
  const [first, last] = [records[0], records.at(-1)]
  const comparison = answer.view === 'compare' && first && last && first !== last ? compareYears(analysis, shortYear(first.label), shortYear(last.label)) : null
  if (comparison) return [comparison.first, comparison.second]
  return answer.view === 'trend' ? (records.length >= 2 ? records : years).slice(-MOST_YEARS) : []
}

/** Drawn from our own figures, never by the AI. */
function Picture({ answer, shown, cited }: { answer: Answer; shown: YearRecord[]; cited: Fact[] }) {
  if (shown.length > 0) {
    return (
      <div className={styles.picture}>
        <Bars name="Revenue" metric="revenue" records={shown} />
        <Bars name="Profit" metric="profit" records={shown} />
        {shown.some((record) => record.unitSuspicion) && <small>Striped: shown as filed, but the unit is in doubt.</small>}
      </div>
    )
  }
  const cards = cited.filter((fact) => fact.figure).slice(0, 4)
  if (answer.view === 'none' || cards.length === 0) return null
  return (
    <ul className={styles.cards}>
      {cards.map((fact) => (
        <li key={fact.id}>
          <span>{fact.label}</span>
          <strong>{shortUnits(fact.figure ?? '')}</strong>
        </li>
      ))}
    </ul>
  )
}

/** Enough for one filing a year in a long answer. If there are more, the newest are kept. */
const MOST_CHIPS = 10

/** The filings behind a statement. Each opens that filing; one without a filing opens the page that explains it. */
export function Citations({ cited, onFollow }: { cited: Fact[]; onFollow?: () => void }) {
  const chips = new Map(cited.flatMap((fact): [string, string][] => (fact.sources.length > 0 ? fact.sources.map(({ id, name }) => [`${id} · ${name}`, `/filings?q=${encodeURIComponent(id)}`]) : [[fact.label, fact.href]])))
  if (chips.size === 0) return null
  return (
    <p className={styles.chips}>
      <span className="sr-only">Sources:</span>
      {[...chips].slice(-MOST_CHIPS).map(([label, to]) => (
        <Link key={label} to={to} onClick={onFollow}>
          {label}
        </Link>
      ))}
    </p>
  )
}

/** The facts the AI named, and the accounts of every year that is drawn. */
export function citedBy(answer: Answer, facts: Fact[], analysis: Analysis): Fact[] {
  const drawn = yearsDrawn(answer, analysis).map((record) => `${record.status === 'missing' ? 'missing' : 'sales'}-${shortYear(record.label)}`)
  return [...new Set([...answer.factIds, ...drawn])].flatMap((id) => facts.find((fact) => fact.id === id) ?? [])
}

export function AnswerView({ answer, analysis, facts, onFollow }: { answer: Answer; analysis: Analysis; facts: Fact[]; onFollow?: () => void }) {
  const cited = citedBy(answer, facts, analysis)
  return (
    <div className={styles.answer}>
      <p className={styles.text}>
        <Prose>{answer.text}</Prose>
      </p>
      <Picture answer={answer} shown={yearsDrawn(answer, analysis)} cited={cited} />
      <Citations cited={cited} {...(onFollow ? { onFollow } : {})} />
    </div>
  )
}
