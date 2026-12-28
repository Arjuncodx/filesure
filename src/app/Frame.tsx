import { Building2, CalendarRange, Files, House, Scale, ShieldAlert } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import type { Analysis } from '../data/analyze'
import { ChatButton } from '../features/assistant/ChatButton'
import { useAssistant } from '../features/assistant/store'
import { buildFindings } from '../narrative/findings'
import { LogoMark } from '../shared/brand/Logo'
import styles from './Frame.module.css'
import { OpenFile } from './OpenFile'
import { useCompany } from './store'

const PAGES = [
  { to: '/', label: 'Overview', short: 'Overview', Icon: House },
  { to: '/story', label: 'Year by year', short: 'Years', Icon: CalendarRange },
  { to: '/problems', label: 'Problems found', short: 'Problems', Icon: ShieldAlert },
  { to: '/compare', label: 'Compare years', short: 'Compare', Icon: Scale },
  { to: '/filings', label: 'Filings', short: 'Filings', Icon: Files },
]

const seriousCount = (analysis: Analysis) => buildFindings(analysis).filter((finding) => finding.serious).length

/** The new page frame: links on the left, company on top, and the chat docked on the right. */
export function Frame({ children }: { children: ReactNode }) {
  const { view, fileName, loadSample } = useCompany()
  const chatOpen = useAssistant((state) => state.open)
  const analysis = view.status === 'ready' ? view.analysis : null
  const company = analysis?.company
  const problems = useMemo(() => (analysis ? seriousCount(analysis) : 0), [analysis])

  return (
    <div className={styles.frame} data-look="calm" data-chat={chatOpen}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <div className={styles.side}>
        <Link to="/" className={styles.home} aria-label="FileSure, go to the overview">
          <LogoMark size={28} />
          FileSure
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {PAGES.map(({ to, label, short, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} aria-label={label}>
              <Icon size={20} strokeWidth={1.8} aria-hidden />
              <span className={styles.long}>{label}</span>
              <span className={styles.short}>{short}</span>
              {to === '/problems' && problems > 0 && <b aria-hidden>{problems}</b>}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className={styles.body}>
        <header className={styles.top}>
          <Link to="/" className={styles.mark} aria-hidden tabIndex={-1}>
            <LogoMark size={28} />
          </Link>
          {company && (
            <p className={styles.company}>
              <Building2 size={18} strokeWidth={1.8} aria-hidden />
              <span title={company.name ?? undefined}>{company.name ?? 'Company name not reported'}</span>
            </p>
          )}
          {company?.note && fileName === null && (
            <small className={styles.sample} title={company.note}>
              Made-up sample
            </small>
          )}
          <span className={styles.push} />
          <OpenFile className={styles.open} />
          {analysis && <ChatButton analysis={analysis} ownFile={fileName !== null} className={styles.ask} insights />}
        </header>
        <main id="main" tabIndex={-1} className={styles.main}>
          {analysis && fileName !== null && (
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
    </div>
  )
}
