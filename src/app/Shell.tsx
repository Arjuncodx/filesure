import { CalendarRange, Files, House, Scale, TriangleAlert } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ChatButton } from '../features/assistant/ChatButton'
import { useAssistant } from '../features/assistant/store'
import { Logo } from '../shared/brand/Logo'
import { Frame } from './Frame'
import { OpenFile } from './OpenFile'
import styles from './Shell.module.css'
import { useCompany } from './store'

const PAGES = [
  { to: '/', label: 'Overview', short: 'Overview', Icon: House },
  { to: '/story', label: 'Year by year', short: 'Years', Icon: CalendarRange },
  { to: '/problems', label: 'Problems found', short: 'Problems', Icon: TriangleAlert },
  { to: '/compare', label: 'Compare years', short: 'Compare', Icon: Scale },
  { to: '/filings', label: 'Filings', short: 'Filings', Icon: Files },
]

/** One set of links: a pill in the top bar on wide screens, a tab bar at the bottom on phones. */
function Pages() {
  return (
    <nav className={styles.nav} aria-label="Main">
      {PAGES.map(({ to, label, short, Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} aria-label={label}>
          <Icon size={21} aria-hidden />
          <span className={styles.long}>{label}</span>
          <span className={styles.short}>{short}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { view, fileName, loadSample } = useCompany()
  const { pathname } = useLocation()
  const company = view.status === 'ready' ? view.analysis.company : null
  const startCompany = useAssistant((state) => state.startCompany)
  const chatName = company && `${company.name ?? ''}:${fileName ?? 'sample'}`
  useEffect(() => {
    if (chatName !== null) startCompany(chatName)
  }, [chatName, startCompany])

  // The new look is on the Overview only, until it is approved for every page.
  if (pathname === '/') return <Frame>{children}</Frame>

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.top}>
        <Link to="/" className={styles.home} aria-label="FileSure, go to the overview">
          <Logo />
        </Link>
        <p className={styles.company}>
          <span title={company?.name ?? undefined}>{company ? (company.name ?? 'Company name not reported') : ''}</span>
          {company?.note && fileName === null && <small title={company.note}>Made-up sample</small>}
        </p>
        <Pages />
        <OpenFile className={styles.openFile} />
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
        <div key={pathname} className={styles.page}>
          {children}
        </div>
      </main>
      {view.status === 'ready' && <ChatButton analysis={view.analysis} ownFile={fileName !== null} />}
    </div>
  )
}
