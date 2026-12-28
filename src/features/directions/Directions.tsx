import { useParams } from 'react-router'
import { useCompany } from '../../app/store'
import { StatusMessage } from '../../shared/ui/StatusMessage'
import { DirectionA } from './DirectionA'
import { DirectionB } from './DirectionB'

/** Temporary: two design directions to choose between. Removed once one is picked. */
export default function Directions() {
  const { direction } = useParams()
  const view = useCompany((state) => state.view)
  if (view.status === 'loading') return <StatusMessage title="Reading the filings…" busy />
  if (view.status === 'error') return <StatusMessage title={view.title} detail={view.detail} />
  return direction === 'b' ? <DirectionB analysis={view.analysis} /> : <DirectionA analysis={view.analysis} />
}
