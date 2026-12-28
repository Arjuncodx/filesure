import type { SourceRef } from '../../data/types'
import styles from './Sources.module.css'

const FIELDS: Record<string, string> = {
  revenue: 'Revenue',
  profit: 'Profit',
  unit: 'Unit',
  filed: 'Filing date',
  financial_year: 'Financial year',
}

/** The filed values behind a statement, exactly as they appear in the file. */
export function Sources({ sources }: { sources: SourceRef[] }) {
  if (sources.length === 0) return null
  return (
    <details className={styles.sources}>
      <summary>Show source figures</summary>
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
