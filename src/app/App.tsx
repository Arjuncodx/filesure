import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Link, Route, Routes } from 'react-router'
import type { Analysis } from '../data/analyze'
import { Overview } from '../features/overview/Overview'
import { StatusMessage } from '../shared/ui/StatusMessage'
import { Shell } from './Shell'
import { useCompany } from './store'
import { useScrollToTarget } from './useScrollToTarget'

// The Overview comes with the first load. The other pages are fetched once it is quiet, or on first visit.
const pages = {
  story: () => import('../features/story/YearStory'),
  problems: () => import('../features/problems/Problems'),
  compare: () => import('../features/compare/Compare'),
  filings: () => import('../features/filings/Filings'),
}
const YearStory = lazy(() => pages.story().then((page) => ({ default: page.YearStory })))
const Problems = lazy(() => pages.problems().then((page) => ({ default: page.Problems })))
const Compare = lazy(() => pages.compare().then((page) => ({ default: page.Compare })))
const Filings = lazy(() => pages.filings().then((page) => ({ default: page.Filings })))

/** Scrolls once the page is really on screen, which can be after its code arrives. */
function Arrived({ children }: { children: ReactNode }) {
  useScrollToTarget(true)
  return children
}

/** Loading and error states are the same for every page. */
function WithCompany({ children }: { children: (analysis: Analysis, ownFile: boolean) => ReactNode }) {
  const { view, fileName, loadSample } = useCompany()

  if (view.status === 'loading') return <StatusMessage title="Reading the filings…" busy />
  if (view.status === 'error') {
    return (
      <StatusMessage title={view.title} detail={view.detail} fileName={fileName}>
        <button type="button" className="button" onClick={() => void loadSample()}>
          {fileName === null ? 'Try again' : 'Back to the sample company'}
        </button>
      </StatusMessage>
    )
  }
  return (
    <Suspense fallback={<StatusMessage title="Opening the page…" busy />}>
      <Arrived>{children(view.analysis, fileName !== null)}</Arrived>
    </Suspense>
  )
}

export function App() {
  const loadSample = useCompany((state) => state.loadSample)
  const name = useCompany((state) => (state.view.status === 'ready' ? state.view.analysis.company.name : null))

  useEffect(() => void loadSample(), [loadSample])
  useEffect(() => {
    const timer = setTimeout(() => Object.values(pages).forEach((load) => void load().catch(() => undefined)), 2500)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    document.title = name ? `${name}: company story` : 'Company story'
  }, [name])

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<WithCompany>{(analysis, ownFile) => <Overview key={analysis.company.name} analysis={analysis} ownFile={ownFile} />}</WithCompany>} />
        <Route path="/story" element={<WithCompany>{(analysis) => <YearStory analysis={analysis} />}</WithCompany>} />
        <Route path="/problems" element={<WithCompany>{(analysis) => <Problems analysis={analysis} />}</WithCompany>} />
        <Route path="/compare" element={<WithCompany>{(analysis) => <Compare analysis={analysis} />}</WithCompany>} />
        <Route path="/filings" element={<WithCompany>{(analysis) => <Filings key={analysis.company.name} analysis={analysis} />}</WithCompany>} />
        <Route
          path="*"
          element={
            <StatusMessage title="There is no page here" detail="The address may be mistyped or out of date.">
              <Link className="button" to="/">
                Go to the company story
              </Link>
            </StatusMessage>
          }
        />
      </Routes>
    </Shell>
  )
}
