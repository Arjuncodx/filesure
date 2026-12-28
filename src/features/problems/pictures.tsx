import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { formatDate, formatMoney } from '../../data/format'
import { spanWords, type Picture } from '../../narrative/findings'
import { Columns } from '../../shared/viz/Columns'
import { Crystal } from '../../shared/viz/Crystal'
import styles from './pictures.module.css'

/** One drawing per kind of problem. Each prints its figures, so nothing depends on reading the shapes. */

type Of<Kind extends Picture['kind']> = Extract<Picture, { kind: Kind }>

function Gap({ years }: Of<'gap'>) {
  return <Columns items={years.map(({ label, inr }) => ({ label, inr }))} />
}

function Unit({ bars, unit }: Of<'unit'>) {
  const [corrected, setCorrected] = useState(false)
  // One scale for both positions, so only the doubtful column moves.
  const scale = Math.max(...bars.flatMap((bar) => [bar.inr, bar.ifLikely ?? 0]))
  return (
    <>
      <Columns
        scale={scale}
        items={bars.map(({ label, inr, ifLikely }) => ({ label, inr: corrected ? (ifLikely ?? inr) : inr, doubt: ifLikely !== null }))}
      />
      <button type="button" role="switch" aria-checked={corrected} className={styles.switch} onClick={() => setCorrected(!corrected)}>
        <i aria-hidden />
        See it as if they meant {unit}
      </button>
      <p className={styles.note} role="status">
        {corrected ? 'This is only a “what if”. Nothing in the app uses it.' : 'This is the figure as filed.'}
      </p>
    </>
  )
}

function Loan({ amount, repaid, recorded, likely }: Of<'loan'>) {
  return (
    <ol className={styles.loan}>
      <li data-wrong>
        <strong>Paid back</strong>
        <span>{formatDate(repaid)}</span>
        <em>Too early</em>
      </li>
      <li>
        <strong>Loan recorded</strong>
        <span>{formatDate(recorded)}</span>
        {amount && <em>{amount}</em>}
      </li>
      {likely && (
        <li data-likely>
          <strong>Possibly paid back here</strong>
          <span>{spanWords(likely).replace(/^b/, 'B')}</span>
        </li>
      )}
    </ol>
  )
}

function Copies({ rows }: Of<'copies'>) {
  const sheet = (name: string, pick: 'first' | 'second') => (
    <div className={styles.sheet}>
      <strong>{name}</strong>
      <dl>
        {rows.map((row) => (
          <div key={row.name} data-same={row.first === row.second}>
            <dt>{row.name}</dt>
            <dd>
              {row[pick]}
              {row.first === row.second && <Check size={15} strokeWidth={3} aria-label="same in both" />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
  return (
    <div className={styles.sheets}>
      {sheet('Copy 1', 'first')}
      {sheet('Copy 2', 'second')}
    </div>
  )
}

function Revised({ rows }: Of<'revised'>) {
  return (
    <dl className={styles.revised}>
      {rows.map((row) => {
        const largest = Math.max(Math.abs(row.before), Math.abs(row.after), 1)
        return (
          <div key={row.name}>
            <dt>{row.name}</dt>
            <dd>
              <span className={styles.before}>
                <small>First filed</small>
                {formatMoney(row.before)}
              </span>
              <ArrowRight size={20} aria-hidden />
              <span>
                <small>Corrected</small>
                {formatMoney(row.after)}
              </span>
            </dd>
            <dd className={styles.pair} aria-hidden>
              <span>
                <Crystal lying share={Math.abs(row.before) / largest} cut={row.before < 0 ? 'loss' : 'sales'} />
              </span>
              <span>
                <Crystal lying share={Math.abs(row.after) / largest} cut={row.after < 0 ? 'loss' : 'solid'} />
              </span>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export function ProblemPicture({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case 'gap':
      return <Gap {...picture} />
    case 'unit':
      return <Unit {...picture} />
    case 'loan':
      return <Loan {...picture} />
    case 'copies':
      return <Copies {...picture} />
    case 'revised':
      return <Revised {...picture} />
  }
}
