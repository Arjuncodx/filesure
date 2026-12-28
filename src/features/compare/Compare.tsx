import { ArrowLeftRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatShort } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { compareYears, type CompareRow } from '../../narrative/compare'
import { keptFrom100, plainOverview, shortYear } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import { Bar, type Tone } from '../../shared/viz/Bar'
import { ExplainButton } from '../assistant/ExplainButton'
import styles from './Compare.module.css'

const toneOf = (name: CompareRow['name'], inr: number, doubt: boolean): Tone =>
  doubt ? 'warn' : name === 'Profit' ? (inr < 0 ? 'loss' : 'profit') : name === 'Costs' ? 'costs' : 'sales'

function Side({ row, inr, tallest, doubt, left = false }: { row: CompareRow; inr: number | null; tallest: number; doubt: boolean; left?: boolean }) {
  return (
    <div className={styles.side} data-left={left}>
      <strong data-loss={row.name === 'Profit' && (inr ?? 0) < 0}>
        {inr === null ? 'Not reported' : row.name === 'Profit' && inr < 0 ? `${formatShort(Math.abs(inr))} lost` : formatShort(inr)}
      </strong>
      <span className={styles.track} data-missing={inr === null}>
        {inr !== null && <Bar lying tone={toneOf(row.name, inr, doubt)} share={Math.abs(inr) / tallest} />}
      </span>
    </div>
  )
}

function Hundred({ year, margin }: { year: string; margin: number | null }) {
  return (
    <div className={`card ${styles.kept}`} data-loss={(margin ?? 0) < 0}>
      <p>{year}</p>
      <strong className="number">{margin === null ? '–' : keptFrom100(Math.abs(margin))}</strong>
      <p>{margin === null ? 'Not reported' : `${margin < 0 ? 'lost for' : 'kept from'} every ₹100 of revenue`}</p>
    </div>
  )
}

function YearPicker({ label, value, years, onChange }: { label: string; value: string; years: YearRecord[]; onChange: (year: string) => void }) {
  return (
    <label className={styles.picker}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {years.map((record) => (
          <option key={record.year} value={shortYear(record.label)}>
            {shortYear(record.label)}
            {/* Left off the chosen year, where it would be cut short on a phone. The heading says it instead. */}
            {shortYear(record.label) === value ? '' : record.status === 'missing' ? ' (missing)' : record.unitSuspicion ? ' (unit in doubt)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Any two years side by side. The choice lives in the address, so it can be shared. */
export function Compare({ analysis }: { analysis: Analysis }) {
  const [params, setParams] = useSearchParams()
  const { years } = analysis.company

  if (years.length < 2) {
    return (
      <>
        <h1 className="title">There are not two years to compare</h1>
        <p className="lead">This file has accounts for {years.length === 0 ? 'no years' : 'only one year'}. Open a file with at least two.</p>
      </>
    )
  }

  const known = (year: string | null) => (years.some((record) => shortYear(record.label) === year) ? year : null)
  const plain = plainOverview(analysis)
  const second = known(params.get('b')) ?? shortYear((plain?.record ?? years.at(-1))?.label ?? '')
  const other = [plain?.base, ...years.toReversed()].find((record) => record && shortYear(record.label) !== second)
  const first = known(params.get('a')) ?? shortYear(other?.label ?? '')
  const choose = (a: string, b: string) => setParams({ a, b }, { replace: true, preventScrollReset: true })
  const comparison = compareYears(analysis, first, second)
  const tallest = Math.max(1, ...(comparison?.rows.flatMap((row) => [Math.abs(row.first ?? 0), Math.abs(row.second ?? 0)]) ?? []))

  return (
    <>
      <h1 className="title" aria-live="polite">
        <Prose>{comparison?.verdict ?? 'Choose two different years'}</Prose>
      </h1>
      <div className={styles.pickers}>
        <YearPicker label="Compare" value={first} years={years} onChange={(year) => choose(year, second)} />
        <button type="button" className="button" aria-label="Swap the two years" onClick={() => choose(second, first)}>
          <ArrowLeftRight size={19} aria-hidden />
        </button>
        <YearPicker label="with" value={second} years={years} onChange={(year) => choose(first, year)} />
        {comparison && <ExplainButton analysis={analysis} question={`Compare ${shortYear(comparison.first.label)} and ${shortYear(comparison.second.label)}`} />}
      </div>

      {comparison && (
        <>
          <section className={`card ${styles.mirror}`} aria-label="Side by side">
            <div className={styles.heads}>
              <h2>{shortYear(comparison.first.label)}</h2>
              <h2>{shortYear(comparison.second.label)}</h2>
            </div>
            {comparison.rows.map((row) => (
              <div key={row.name} className={styles.row}>
                <Side left row={row} inr={row.first} tallest={tallest} doubt={comparison.first.unitSuspicion !== null} />
                <div className={styles.middle}>
                  <h3>{row.name}</h3>
                  <p data-caution={comparison.caution}>{row.change}</p>
                </div>
                <Side row={row} inr={row.second} tallest={tallest} doubt={comparison.second.unitSuspicion !== null} />
              </div>
            ))}
            <p className={styles.note}>
              Costs are revenue minus profit. {comparison.first.startedOn ? `${shortYear(comparison.first.label)} was not a full year.` : ''}
            </p>
          </section>
          <div className={styles.pair}>
            <Hundred year={shortYear(comparison.first.label)} margin={comparison.margins[0]} />
            <Hundred year={shortYear(comparison.second.label)} margin={comparison.margins[1]} />
          </div>
        </>
      )}
    </>
  )
}
