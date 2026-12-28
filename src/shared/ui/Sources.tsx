import type { SourceRef } from '../../data/types'
import styles from './Sources.module.css'

const FIELDS: Record<string, string> = {
  revenue: 'Revenue',
  profit: 'Profit',
  unit: 'Unit',
  filed: 'Filed on',
  financial_year: 'Financial year',
}

/** The filed values behind a statement, exactly as they appear in the file. */
export function Sources({ sources, label = 'See details' }: { sources: SourceRef[]; label?: string }) {
  if (sources.length === 0) return null
  return (
    <details className={`details ${styles.sources}`}>
      <summary>{label}</summary>
      <ul>
        {sources.map((source, index) => (
          <li key={`${source.path}-${index}`}>
            <span>{FIELDS[source.field] ?? source.field}</span>
            <strong>
              {source.original}
              {source.unit ? ` ${source.unit}` : ''}
            </strong>
            <span>
              {source.filingId ? `Filing ${source.filingId}, ` : ''}
              {source.path}
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}
