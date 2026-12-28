import { Bell, ChevronDown, FolderOpen, Menu, RotateCcw, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import type { Analysis } from '../data/analyze'
import { formatDate, formatFyLong, shortCompanyName } from '../data/format'
import { buildFindings } from '../narrative/findings'
import { periodOf } from '../narrative/period'
import type { YearRecord } from '../data/types'
import { FilePicker } from './OpenFile'
import styles from './Header.module.css'
import { find, searchable } from './search'
import { useCompany } from './store'

/** Closes a small panel on Escape or on a press outside it. */
function useDismiss(open: boolean, close: () => void) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, close])
  return box
}

function SearchBox({ analysis }: { analysis: Analysis }) {
  const [text, setText] = useState('')
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const all = useMemo(() => searchable(analysis), [analysis])
  const hits = useMemo(() => find(all, text), [all, text])
  const navigate = useNavigate()
  const close = useMemo(() => () => setOpen(false), [])
  const box = useDismiss(open, close)
  const shown = open && text.trim() !== ''
  const go = (to: string | undefined) => {
    if (!to) return
    setText('')
    setOpen(false)
    void navigate(to)
  }
  return (
    <div ref={box} className={styles.search}>
      <Search size={17} strokeWidth={1.8} aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label="Search years, filings and problems"
        aria-expanded={shown}
        aria-controls="search-results"
        aria-activedescendant={shown && hits[at] ? `hit-${at}` : undefined}
        placeholder="Search a year, filing or page…"
        maxLength={80}
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value)
          setAt(0)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
          if (event.key === 'Tab') setOpen(false)
          if (event.key === 'Enter') go(hits[at]?.to)
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setAt((now) => (hits.length === 0 ? 0 : (now + (event.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length))
          }
        }}
      />
      <ul id="search-results" role="listbox" aria-label="Results" className={styles.results} hidden={!shown}>
        {hits.map((hit, index) => (
          <li key={`${hit.kind}-${hit.to}-${index}`} id={`hit-${index}`} role="option" aria-selected={index === at} onPointerMove={() => setAt(index)} onClick={() => go(hit.to)}>
            <span>{hit.kind}</span>
            <strong>{hit.title}</strong>
            <small>{hit.detail}</small>
          </li>
        ))}
        {shown && hits.length === 0 && <li className={styles.nothing}>Nothing matches. Try a year, a form or a name.</li>}
      </ul>
    </div>
  )
}

const optionText = (record: YearRecord, text: string) => `${text}${record.status === 'missing' ? ' (missing)' : record.unitSuspicion ? ' (unit in doubt)' : ''}`

function YearPickers({ analysis }: { analysis: Analysis }) {
  const { selectedYear, againstYear, selectYear, selectAgainst } = useCompany()
  const period = periodOf(analysis, selectedYear, againstYear)
  const { years } = analysis.company
  if (!period) return null
  const earlier = years.filter((record) => record.year < period.now.year)
  return (
    <div className={styles.pickers}>
      <label>
        <span className="sr-only">Financial year</span>
        <select value={period.now.year} onChange={(event) => selectYear(Number(event.target.value))}>
          {years.toReversed().map((record) => (
            <option key={record.year} value={record.year}>
              {optionText(record, formatFyLong(record.year))}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden />
      </label>
      <label data-second>
        <span className="sr-only">Compare with</span>
        <select value={period.before?.year ?? ''} disabled={earlier.length === 0} onChange={(event) => selectAgainst(Number(event.target.value))}>
          {earlier.length === 0 && <option value="">No earlier year</option>}
          {earlier.toReversed().map((record) => (
            <option key={record.year} value={record.year}>
              {optionText(record, `vs. ${formatFyLong(record.year)}`)}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden />
      </label>
    </div>
  )
}

function Popup({ label, className, button, children }: { label: string; className: string | undefined; button: ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const close = useMemo(() => () => setOpen(false), [])
  const box = useDismiss(open, close)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div
      ref={box}
      className={styles.popup}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        close()
        trigger.current?.focus()
      }}
    >
      <button ref={trigger} type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {button}
      </button>
      {open && <div className={styles.panel}>{children(close)}</div>}
    </div>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

/** The pages that change with the chosen years. The others always show every year, so they get no pickers. */
const FOLLOWS_YEAR = ['/', '/revenue', '/insights']

/** The company, the search, the two years to compare, the alerts and the company menu. */
export function Header({ analysis, onMenu, menuRef, ask }: { analysis: Analysis | null; onMenu: () => void; menuRef: Ref<HTMLButtonElement>; ask: ReactNode }) {
  const { view, fileName, loadSample } = useCompany()
  const { pathname } = useLocation()
  const company = analysis?.company
  const name = company ? (company.name ?? 'Company name not reported') : ''
  const serious = useMemo(() => (analysis ? buildFindings(analysis).filter((finding) => finding.serious) : []), [analysis])
  const started = company?.filings.find((filing) => filing.form.toLowerCase() === 'incorporation')?.filed.iso
  return (
    <header className={styles.header}>
      <button ref={menuRef} type="button" className={styles.menu} aria-label="Open the menu" onClick={onMenu}>
        <Menu size={21} aria-hidden />
      </button>
      <div className={styles.company}>
        <p className={styles.name}>
          <strong title={name}>{name}</strong>
          {company?.note && fileName === null && <span title={company.note}>Made-up sample</span>}
          {fileName !== null && <span title={fileName}>Your file</span>}
        </p>
        {company && (
          <p className={styles.ids}>
            CIN not reported{started && ` · Began ${formatDate(started)}`} · {company.filings.length} {company.filings.length === 1 ? 'filing' : 'filings'}
          </p>
        )}
      </div>
      {analysis && (
        <>
          <SearchBox key={name} analysis={analysis} />
          {FOLLOWS_YEAR.includes(pathname) && <YearPickers analysis={analysis} />}
          {ask}
          <Popup
            label={serious.length === 0 ? 'Alerts: none' : `Alerts: ${serious.length} to check`}
            className={styles.round}
            button={
              <>
                <Bell size={18} strokeWidth={1.8} aria-hidden />
                {serious.length > 0 && <i aria-hidden />}
              </>
            }
          >
            {(close) => (
              <>
                <h2>{serious.length === 0 ? 'Nothing needs a check' : `${serious.length} to check`}</h2>
                <ul>
                  {serious.map((finding) => (
                    <li key={finding.id}>
                      <Link to={`/quality#${finding.id}`} onClick={close}>
                        {finding.short}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Popup>
        </>
      )}
      {view.status === 'loading' && FOLLOWS_YEAR.includes(pathname) && <div className={styles.pickers} data-wait aria-hidden />}
      <Popup label="Company menu" className={styles.avatar} button={<span aria-hidden>{company?.name ? initials(company.name) : '–'}</span>}>
        {(close) => (
          <>
            <h2>{company?.name ? shortCompanyName(company.name) : 'No company open'}</h2>
            <p>{fileName === null ? 'The sample company' : `From ${fileName}`}</p>
            <FilePicker onChosen={close}>
              {(choose) => (
                <button type="button" onClick={choose}>
                  <FolderOpen size={17} aria-hidden />
                  Open a filings file (JSON)
                </button>
              )}
            </FilePicker>
            {fileName !== null && (
              <button
                type="button"
                onClick={() => {
                  close()
                  void loadSample()
                }}
              >
                <RotateCcw size={17} aria-hidden />
                Back to the sample company
              </button>
            )}
          </>
        )}
      </Popup>
    </header>
  )
}
