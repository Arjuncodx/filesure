import { Search } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { shortUnits } from '../../data/format'
import { buildFilingList, type FilingEntry } from '../../narrative/filingList'
import { Prose } from '../../shared/ui/Prose'
import styles from './Filings.module.css'

const FIRST_SHOWN = 60

function Notes({ entry }: { entry: FilingEntry }) {
  return entry.notes.map((note) => (
    <span key={note.text} className="tag" data-tone={note.tone}>
      {note.text}
    </span>
  ))
}

function Card({ entry }: { entry: FilingEntry }) {
  return (
    <li className={`card ${styles.card}`}>
      <div className={styles.top}>
        <span>{entry.form}</span>
        <span>{entry.date}</span>
      </div>
      <h3>
        <Prose>{entry.what}</Prose>
      </h3>
      {entry.figures.length > 0 && (
        <dl>
          {entry.figures.map((figure) => (
            <div key={figure.name}>
              <dt>{figure.name}</dt>
              <dd data-loss={figure.loss}>{shortUnits(figure.text)}</dd>
            </div>
          ))}
        </dl>
      )}
      {entry.notes.length > 0 && (
        <p className={styles.notes}>
          <Notes entry={entry} />
        </p>
      )}
      <p className={styles.meaning}>
        <span>{entry.meaning}</span> <span className="mono">{entry.id ?? 'No number'}</span>
      </p>
    </li>
  )
}

function FilingTable({ entries }: { entries: FilingEntry[] }) {
  return (
    <div className={`card ${styles.tableBox}`} tabIndex={0} role="region" aria-label="Filings table">
      <table>
        <thead>
          <tr>
            <th scope="col">Filed on</th>
            <th scope="col">Kind</th>
            <th scope="col">What it says</th>
            <th scope="col">Revenue</th>
            <th scope="col">Profit</th>
            <th scope="col">Number</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const [revenue, profit] = [entry.figures.find((item) => item.name === 'Revenue'), entry.figures.find((item) => item.name !== 'Revenue')]
            return (
              <tr key={entry.key}>
                <td>{entry.date}</td>
                <td>{entry.form}</td>
                <td>
                  <Prose>{entry.what}</Prose> <Notes entry={entry} />
                </td>
                <td>{revenue && shortUnits(revenue.text)}</td>
                <td data-loss={profit?.loss}>{profit && `${profit.loss ? '−' : ''}${shortUnits(profit.text)}`}</td>
                <td className="mono">{entry.id ?? 'None'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function Filings({ analysis }: { analysis: Analysis }) {
  const [params] = useSearchParams()
  const all = useMemo(() => buildFilingList(analysis), [analysis])
  const forms = useMemo(() => [...new Set(all.map((entry) => entry.form))].map((form) => ({ form, count: all.filter((entry) => entry.form === form).length })).sort((a, b) => b.count - a.count), [all])
  const [text, setText] = useState(params.get('q') ?? '')
  const [form, setForm] = useState<string | null>(null)
  const [flagged, setFlagged] = useState(false)
  const [asTable, setAsTable] = useState(false)
  const [everything, setEverything] = useState(false)
  const words = useDeferredValue(text).toLowerCase().split(/\s+/).filter(Boolean)
  const found = all.filter((entry) => (form === null || entry.form === form) && (!flagged || entry.notes.some((note) => note.tone === 'warn')) && words.every((word) => entry.search.includes(word)))
  const shown = everything ? found : found.slice(0, FIRST_SHOWN)
  const years = [...new Set(shown.map((entry) => entry.iso?.slice(0, 4) ?? 'No date'))]
  const flaggedCount = all.filter((entry) => entry.notes.some((note) => note.tone === 'warn')).length
  const copies = analysis.company.duplicates.reduce((sum, group) => sum + group.dropped.length, 0)
  const counted = all.length - copies
  const clear = () => {
    setText('')
    setForm(null)
    setFlagged(false)
  }

  return (
    <>
      <h1 className="title">
        {counted} {counted === 1 ? 'filing tells' : 'filings tell'} this story
      </h1>
      <p className="lead">A filing is a paper the company gave to the government. {copies === 0 ? 'The newest is first.' : `${copies === 1 ? 'One is' : `${copies} are`} in the data twice, so you see ${all.length} below.`}</p>

      <div className={styles.tools}>
        <label className={styles.search}>
          <Search size={20} aria-hidden />
          <span className="sr-only">Search the filings</span>
          <input type="search" value={text} placeholder="Search: loan, 2019, a name…" maxLength={100} onChange={(event) => setText(event.target.value)} />
        </label>
        <div className={styles.switch} role="group" aria-label="Show as">
          <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
            Timeline
          </button>
          <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
            Table
          </button>
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Kind of filing">
        <button type="button" aria-pressed={form === null} onClick={() => setForm(null)}>
          All kinds
        </button>
        {flaggedCount > 0 && (
          <button type="button" data-warn aria-pressed={flagged} onClick={() => setFlagged(!flagged)}>
            Needs a check <span>{flaggedCount}</span>
          </button>
        )}
        {forms.slice(0, 12).map((item) => (
          <button key={item.form} type="button" aria-pressed={form === item.form} onClick={() => setForm(form === item.form ? null : item.form)}>
            {item.form} <span>{item.count}</span>
          </button>
        ))}
      </div>
      <p className={styles.count} role="status">
        {found.length === all.length ? `Showing all ${all.length}` : `${found.length} of ${all.length} match`}
      </p>

      {found.length === 0 ? (
        <div className={`card ${styles.none}`}>
          <h2>No filing matches</h2>
          <p>Try a shorter word, or show everything again.</p>
          <button type="button" className="button" data-strong onClick={clear}>
            Show all filings
          </button>
        </div>
      ) : asTable ? (
        <FilingTable entries={shown} />
      ) : (
        <ol className={styles.timeline}>
          {years.map((year) => (
            <li key={year}>
              <h2>{year}</h2>
              <ul>
                {shown
                  .filter((entry) => (entry.iso?.slice(0, 4) ?? 'No date') === year)
                  .map((entry) => (
                    <Card key={entry.key} entry={entry} />
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
      {found.length > shown.length && (
        <button type="button" className={`button ${styles.more}`} onClick={() => setEverything(true)}>
          Show {found.length - shown.length} more
        </button>
      )}
    </>
  )
}
