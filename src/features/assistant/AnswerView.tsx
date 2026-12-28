import { Link } from 'react-router'
import type { Answer } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import type { YearRecord } from '../../data/types'
import { compareYears } from '../../narrative/compare'
import type { Fact } from '../../narrative/facts'
import { shortYear } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import { Columns, type ColumnItem } from '../../shared/viz/Columns'
import styles from './AnswerView.module.css'

const MOST_YEARS = 5

const columnOf = (record: YearRecord): ColumnItem => ({
  label: shortYear(record.label),
  inr: record.revenue?.inr ?? null,
  profit: record.unitSuspicion ? null : record.profit?.inr,
  doubt: record.unitSuspicion !== null,
})

/** Drawn from our own figures. The AI only chooses which years and which kind of picture. */
function Picture({ answer, analysis, cited }: { answer: Answer; analysis: Analysis; cited: Fact[] }) {
  const records = analysis.company.years.filter((record) => answer.years.includes(shortYear(record.label)))
  const cards = cited.filter((fact) => fact.figure).slice(0, 4)

  if (answer.view === 'compare' && records.length >= 2) {
    const [first, second] = [records[0], records.at(-1)]
    const comparison = first && second && compareYears(analysis, shortYear(first.label), shortYear(second.label))
    if (comparison) {
      return (
        <div className={styles.picture}>
          <Chart records={[comparison.first, comparison.second]} />
          <Link to={`/compare?a=${shortYear(comparison.first.label)}&b=${shortYear(comparison.second.label)}`}>See the full comparison</Link>
        </div>
      )
    }
  }
  if (answer.view === 'trend') {
    const shown = (records.length >= 2 ? records : analysis.company.years).slice(-MOST_YEARS)
    if (shown.length > 0) {
      return (
        <div className={styles.picture}>
          <Chart records={shown} />
        </div>
      )
    }
  }
  if (answer.view === 'none' || cards.length === 0) return null
  return (
    <ul className={styles.cards}>
      {cards.map((fact) => (
        <li key={fact.id}>
          <strong>{fact.figure}</strong>
          <span>{fact.label}</span>
        </li>
      ))}
    </ul>
  )
}

function Chart({ records }: { records: YearRecord[] }) {
  const items = records.map(columnOf)
  return (
    <>
      <Columns height="7rem" items={items} />
      <p className={styles.key} aria-hidden>
        <span data-key="sales">Sales</span>
        <span data-key="profit">Kept as profit</span>
        {items.some((item) => (item.profit ?? 0) < 0) && <span data-key="loss">Loss</span>}
      </p>
    </>
  )
}

export function FactLinks({ cited, onFollow }: { cited: Fact[]; onFollow?: () => void }) {
  if (cited.length === 0) return null
  return (
    <p className={styles.links}>
      <span>Check it:</span>
      {cited.slice(0, 4).map((fact) => (
        <Link key={fact.id} to={fact.href} onClick={onFollow}>
          {fact.label}
        </Link>
      ))}
    </p>
  )
}

export function AnswerView({ answer, analysis, facts, onFollow }: { answer: Answer; analysis: Analysis; facts: Fact[]; onFollow?: () => void }) {
  const cited = answer.factIds.flatMap((id) => facts.find((fact) => fact.id === id) ?? [])
  return (
    <div className={styles.answer}>
      <p>
        <Prose>{answer.text}</Prose>
      </p>
      <Picture answer={answer} analysis={analysis} cited={cited} />
      <FactLinks cited={cited} {...(onFollow ? { onFollow } : {})} />
    </div>
  )
}
