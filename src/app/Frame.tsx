import { X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { formatDate } from '../data/format'
import { ChatButton } from '../features/assistant/ChatButton'
import { useAssistant } from '../features/assistant/store'
import { buildFindings } from '../narrative/findings'
import { LogoMark } from '../shared/brand/Logo'
import styles from './Frame.module.css'
import { Header } from './Header'
import { PAGES } from './pages'
import { useCompany } from './store'

/** The page frame: links on the left, the company on top, and the analyst docked on the right edge. */
export function Frame({ children }: { children: ReactNode }) {
  const { view, fileName } = useCompany()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const analysis = view.status === 'ready' ? view.analysis : null
  const problems = useMemo(() => (analysis ? buildFindings(analysis).filter((finding) => finding.serious).length : 0), [analysis])
  const newest = useMemo(() => analysis?.company.filings.flatMap((filing) => filing.filed.iso ?? []).sort().at(-1), [analysis])

  const startCompany = useAssistant((state) => state.startCompany)
  const chatName = analysis && `${analysis.company.name ?? ''}:${fileName ?? 'sample'}`
  useEffect(() => {
    if (chatName !== null) startCompany(chatName)
  }, [chatName, startCompany])
  useEffect(() => {
    if (menu) side.current?.querySelector('button')?.focus()
  }, [menu])
  const close = () => {
    setMenu(false)
    opener.current?.focus()
  }

  return (
    <div className={styles.frame} data-menu={menu}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <div ref={side} className={styles.side} onKeyDown={(event) => event.key === 'Escape' && menu && close()}>
        <div className={styles.brand}>
          <Link to="/" aria-label="FileSure, go to the overview" onClick={() => setMenu(false)}>
            <LogoMark size={32} />
            <span>
              FileSure
              <small>Financial intelligence</small>
            </span>
          </Link>
          <button type="button" aria-label="Close the menu" onClick={close}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <nav aria-label="Main">
          {PAGES.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} aria-label={label} onClick={() => setMenu(false)}>
              <Icon size={18} strokeWidth={1.7} aria-hidden />
              {label}
              {to === '/quality' && problems > 0 && <b aria-hidden>{problems}</b>}
              <i aria-hidden />
            </NavLink>
          ))}
        </nav>
        {newest && (
          <p className={styles.foot}>
            <i aria-hidden />
            Latest filing · {formatDate(newest)}
          </p>
        )}
      </div>
      <button type="button" className={styles.shade} aria-hidden tabIndex={-1} onClick={close} />
      <div className={styles.body}>
        <Header analysis={analysis} menuRef={opener} onMenu={() => setMenu(true)} ask={analysis && <ChatButton analysis={analysis} ownFile={fileName !== null} />} />
        <main id="main" tabIndex={-1} className={styles.main}>
          <div key={pathname} className={styles.page}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
