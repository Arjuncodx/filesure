import { FolderOpen, Menu, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatYear } from '../data/format'
import styles from './Shell.module.css'
import { useCompany } from './store'
import { useActiveSection } from './useActiveSection'

const SECTIONS = [
  { id: 'glance', label: 'At a glance' },
  { id: 'story', label: 'Year by year' },
  { id: 'problems', label: 'Problems found' },
]

function OpenFile({ onOpened }: { onOpened?: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const openFile = useCompany((state) => state.openFile)
  return (
    <div className={styles.openFile}>
      <button type="button" className={styles.openButton} onClick={() => input.current?.click()}>
        <FolderOpen size={18} aria-hidden />
        Open a filings file
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Filings file (JSON)"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          onOpened?.()
          window.scrollTo(0, 0)
          void openFile(file)
        }}
      />
      <p>JSON files only. Your file stays in this browser.</p>
    </div>
  )
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const ready = useCompany((state) => state.view.status === 'ready')
  const active = useActiveSection(SECTIONS.map((section) => section.id), ready)
  return (
    <>
      {ready && (
        <nav aria-label="Sections of this page">
          <ul>
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={onNavigate}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <OpenFile onOpened={onNavigate} />
    </>
  )
}

function Drawer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  return (
    <dialog
      ref={dialog}
      className={styles.drawer}
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <motion.div className={styles.drawerPanel} initial={{ x: '-100%' }} animate={{ x: 0 }}>
        <button type="button" className={styles.iconButton} aria-label="Close menu" onClick={onClose}>
          <X aria-hidden />
        </button>
        <Navigation onNavigate={onClose} />
      </motion.div>
    </dialog>
  )
}

function YearSelect() {
  const { view, selectedYear, selectYear } = useCompany()
  if (view.status !== 'ready' || selectedYear === null) return null
  return (
    <label className={styles.year}>
      <span>Financial year</span>
      <select value={selectedYear} onChange={(event) => selectYear(Number(event.target.value))}>
        {[...view.analysis.company.years].reverse().map((record) => (
          <option key={record.year} value={record.year}>
            {formatYear(record.year)}
            {record.status === 'missing' ? ' (not reported)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { view, fileName, loadSample } = useCompany()
  const company = view.status === 'ready' ? view.analysis.company : null

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <aside className={styles.sidebar}>
        <p className={styles.product}>Company story</p>
        <Navigation />
      </aside>
      <div className={styles.page}>
        <header className={styles.header}>
          <button type="button" className={styles.menuButton} aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <Menu aria-hidden />
          </button>
          <div className={styles.identity}>
            <h1>{company ? (company.name ?? 'Company name not reported') : 'Company story'}</h1>
            {company?.note && <p>{company.note}</p>}
          </div>
          <YearSelect />
        </header>
        <main id="main" tabIndex={-1} className={styles.main}>
          {view.status === 'ready' && fileName !== null && (
            <p className={styles.fileBar}>
              <span>
                Showing <strong>{fileName}</strong>
              </span>
              <button type="button" className="button" onClick={() => void loadSample()}>
                Back to the sample company
              </button>
            </p>
          )}
          {children}
        </main>
      </div>
      {menuOpen && <Drawer onClose={() => setMenuOpen(false)} />}
    </div>
  )
}
