import { lazy, Suspense, useEffect, useMemo, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import type { Analysis } from '../data/analyze'
import { Overview } from '../features/overview/Overview'
import { Tabs } from '../features/performance/Tabs'
import { periodOf, type Period } from '../narrative/period'
import { StatusMessage } from '../shared/ui/StatusMessage'
import { Frame } from './Frame'
import { useCompany } from './store'
import { useScrollToTarget } from './useScrollToTarget'

// The Overview comes with the first load. The other pages are fetched once it is quiet, or on first visit.
const pages = {
  story: () => import('../features/story/YearStory'),
  problems: () => import('../features/problems/Problems'),
  compare: () => import('../features/compare/Compare'),
  filings: () => import('../features/filings/Filings'),
  revenue: () => import('../features/money/RevenueProfit'),
  balance: () => import('../features/money/BalanceSheet'),
  cash: () => import('../features/money/CashFlow'),
  insights: () => import('../features/insights/AiInsights'),
}
const YearStory = lazy(() => pages.story().then((page) => ({ default: page.YearStory })))
const Problems = lazy(() => pages.problems().then((page) => ({ default: page.Problems })))
const Compare = lazy(() => pages.compare().then((page) => ({ default: page.Compare })))
const Filings = lazy(() => pages.filings().then((page) => ({ default: page.Filings })))
const RevenueProfit = lazy(() => pages.revenue().then((page) => ({ default: page.RevenueProfit })))
const BalanceSheet = lazy(() => pages.balance().then((page) => ({ default: page.BalanceSheet })))
const CashFlow = lazy(() => pages.cash().then((page) => ({ default: page.CashFlow })))
const AiInsights = lazy(() => pages.insights().then((page) => ({ default: page.AiInsights })))

/** Scrolls once the page is really on screen, which can be after its code arrives. */
function Arrived({ children }: { children: ReactNode }) {
  useScrollToTarget(true)
  return children
}

/** Loading and error states are the same for every page. */
function WithCompany({ children }: { children: (analysis: Analysis, period: Period | null) => ReactNode }) {
  const { view, fileName, loadSample, selectedYear, againstYear } = useCompany()
  const analysis = view.status === 'ready' ? view.analysis : null
  const period = useMemo(() => analysis && periodOf(analysis, selectedYear, againstYear), [analysis, selectedYear, againstYear])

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
      <Arrived>{children(view.analysis, period)}</Arrived>
    </Suspense>
  )
}

const NoAccounts = () => <StatusMessage title="No yearly accounts" detail="This file has no accounts filings, so there is no revenue or profit to show." />

export function App() {
  const { search } = useLocation()
  const loadSample = useCompany((state) => state.loadSample)
  const ownFile = useCompany((state) => state.fileName !== null)
  const name = useCompany((state) => (state.view.status === 'ready' ? state.view.analysis.company.name : null))

  useEffect(() => void loadSample(), [loadSample])
  useEffect(() => {
    const timer = setTimeout(() => Object.values(pages).forEach((load) => void load().catch(() => undefined)), 2500)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    document.title = name ? `${name} · FileSure` : 'FileSure'
  }, [name])

  return (
    <Frame>
      <Routes>
        <Route path="/" element={<WithCompany>{(analysis, period) => <Overview key={analysis.company.name} analysis={analysis} period={period} />}</WithCompany>} />
        <Route
          path="/performance"
          element={
            <WithCompany>
              {(analysis) => (
                <>
                  <Tabs />
                  <YearStory analysis={analysis} />
                </>
              )}
            </WithCompany>
          }
        />
        <Route
          path="/performance/compare"
          element={
            <WithCompany>
              {(analysis) => (
                <>
                  <Tabs />
                  <Compare analysis={analysis} />
                </>
              )}
            </WithCompany>
          }
        />
        <Route path="/revenue" element={<WithCompany>{(analysis, period) => (period ? <RevenueProfit analysis={analysis} period={period} /> : <NoAccounts />)}</WithCompany>} />
        <Route path="/balance-sheet" element={<WithCompany>{(analysis) => <BalanceSheet analysis={analysis} />}</WithCompany>} />
        <Route path="/cash-flow" element={<WithCompany>{(analysis) => <CashFlow analysis={analysis} />}</WithCompany>} />
        <Route path="/filings" element={<WithCompany>{(analysis) => <Filings key={`${analysis.company.name ?? ''}${search}`} analysis={analysis} />}</WithCompany>} />
        <Route path="/quality" element={<WithCompany>{(analysis) => <Problems analysis={analysis} />}</WithCompany>} />
        <Route path="/insights" element={<WithCompany>{(analysis, period) => <AiInsights key={analysis.company.name} analysis={analysis} period={period} ownFile={ownFile} />}</WithCompany>} />
        <Route
          path="*"
          element={
            <StatusMessage title="There is no page here" detail="The address may be mistyped or out of date.">
              <Link className="button" to="/">
                Go to the overview
              </Link>
            </StatusMessage>
          }
        />
      </Routes>
    </Frame>
  )
}
