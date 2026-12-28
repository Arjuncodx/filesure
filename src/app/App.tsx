import { lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes } from 'react-router'
import { Overview } from '../features/overview/Overview'
import { StatusMessage } from '../shared/ui/StatusMessage'
import { Shell } from './Shell'
import { useCompany } from './store'

const Directions = lazy(() => import('../features/directions/Directions'))

function Home() {
  const { view, fileName, selectedYear, loadSample, selectYear } = useCompany()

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
  return <Overview analysis={view.analysis} year={selectedYear} onSelectYear={selectYear} />
}

export function App() {
  const loadSample = useCompany((state) => state.loadSample)
  const name = useCompany((state) => (state.view.status === 'ready' ? state.view.analysis.company.name : null))

  useEffect(() => void loadSample(), [loadSample])
  useEffect(() => {
    document.title = name ? `${name}: company story` : 'Company story'
  }, [name])

  return (
    <Routes>
      <Route
        path="/design/:direction"
        element={
          <Suspense fallback={<StatusMessage title="Loading the design…" busy />}>
            <Directions />
          </Suspense>
        }
      />
      <Route path="*" element={<Pages />} />
    </Routes>
  )
}

function Pages() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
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
