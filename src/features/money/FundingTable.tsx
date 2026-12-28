import { Link } from 'react-router'
import { formatShort } from '../../data/format'
import type { FundingEntry } from '../../data/funding'
import kit from '../../shared/ui/kit.module.css'
import { filedText, FUNDING_NAMES } from './words'

/** Each filing that moved money between the company and its owners or lenders. */
export function FundingTable({ entries }: { entries: FundingEntry[] }) {
  return (
    <div className={kit.scroll} tabIndex={0} role="region" aria-label="Share and loan filings">
      <table className={kit.table}>
        <thead>
          <tr>
            <th scope="col">What happened</th>
            <th scope="col">Filed on</th>
            <th scope="col">Filing</th>
            <th scope="col" data-num>Amount</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.filing.path}>
              <th scope="row">{FUNDING_NAMES[entry.kind]}</th>
              <td>
                {filedText(entry)} {entry.dateInDoubt && <span className={kit.badge} data-tone="warn">Check date</span>}
              </td>
              <td className="mono">{entry.filing.id ? <Link to={`/filings?q=${encodeURIComponent(entry.filing.id)}`}>{entry.filing.id}</Link> : 'None'}</td>
              <td data-num>
                {entry.kind === 'repaid' ? '−' : ''}
                {formatShort(entry.inr)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
