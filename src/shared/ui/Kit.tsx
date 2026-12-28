import type { CSSProperties, ReactNode } from 'react'
import type { Badge, Kpi } from '../../narrative/period'
import styles from './kit.module.css'

export function BadgeLabel({ badge }: { badge: Badge }) {
  return (
    <span className={styles.badge} data-tone={badge.tone}>
      <span aria-hidden>{badge.text}</span>
      <span className="sr-only">{badge.spoken}</span>
    </span>
  )
}

export function KpiCard({ kpi, children }: { kpi: Kpi; children?: ReactNode }) {
  return (
    <section className={styles.kpi} aria-label={kpi.label}>
      <h2>{kpi.label}</h2>
      <div>
        <strong data-loss={kpi.loss} data-none={kpi.value === 'Not reported'}>
          {kpi.value}
        </strong>
        {kpi.badge && <BadgeLabel badge={kpi.badge} />}
      </div>
      <div className={styles.foot}>
        <p>{kpi.note}</p>
        {children}
      </div>
    </section>
  )
}

export const KpiRow = ({ children, count }: { children: ReactNode; count: number }) => (
  <div className={styles.kpis} data-count={count} style={{ '--count': count } as CSSProperties}>
    {children}
  </div>
)

export function Panel({ id, title, sub, tools, children }: { id: string; title: string; sub?: ReactNode; tools?: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.panel} aria-labelledby={id}>
      <div className={styles.top}>
        <div>
          <h2 id={id}>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {tools && <div className={styles.tools}>{tools}</div>}
      </div>
      {children}
    </section>
  )
}

export function Switch<Value extends string>({ label, options, value, onChange }: { label: string; options: [Value, string][]; value: Value; onChange: (value: Value) => void }) {
  return (
    <div className={styles.switch} role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  )
}

/** A line for something the filings do not contain. */
export const notInFilings = (label: string, note: string): Kpi => ({ label, value: 'Not reported', loss: false, badge: null, note })
