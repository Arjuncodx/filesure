import { useEffect, type ReactNode } from 'react'
import { Link, Route, Routes } from 'react-router'
import type { Analysis } from '../data/analyze'
import { Compare } from '../features/compare/Compare'
import { Filings } from '../features/filings/Filings'
import { Overview } from '../features/overview/Overview'
import { Problems } from '../features/problems/Problems'
import { YearStory } from '../features/story/YearStory'
import { StatusMessage } from '../shared/ui/StatusMessage'
import { Shell } from './Shell'
import { useCompany } from './store'
import { useScrollToTarget } from './useScrollToTarget'

/** Loading and error states are the same for every page. */
function WithCompany({ children }: { children: (analysis: Analysis, ownFile: boolean) => ReactNode }) {
  const { view, fileName, loadSample } = useCompany()
  useScrollToTarget(view.status === 'ready')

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
  return children(view.analysis, fileName !== null)
}

export function App() {
  const loadSample = useCompany((state) => state.loadSample)
  const name = useCompany((state) => (state.view.status === 'ready' ? state.view.analysis.company.name : null))

  useEffect(() => void loadSample(), [loadSample])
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
