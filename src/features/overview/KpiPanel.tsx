import { ArrowDown, ArrowUp, Equal } from 'lucide-react'
import type { YearRecord } from '../../data/types'
import { Figure } from '../../shared/ui/Figure'
import { Prose } from '../../shared/ui/Prose'
import { buildKpis } from './kpis'
import styles from './KpiPanel.module.css'

const ICONS = { up: ArrowUp, down: ArrowDown, flat: Equal }

export function KpiPanel({ years, year }: { years: YearRecord[]; year: number }) {
  return (
    <section className={styles.panel} aria-label="Key figures">
      <ul className={styles.list}>
        {buildKpis(years, year).map((kpi) => {
          const Icon = kpi.change ? ICONS[kpi.change.direction] : null
          return (
            <li key={kpi.id}>
              <h2>{kpi.label}</h2>
              <div className={kpi.money || kpi.text !== 'Not reported' ? styles.value : styles.absent}>
                {kpi.money ? <Figure key={year} money={kpi.money} label={kpi.label} /> : kpi.text}
              </div>
              {kpi.change && Icon && (
                <p className={styles.change} data-tone={kpi.change.tone}>
                  <Icon size={16} strokeWidth={2.5} aria-hidden />
                  <span><Prose>{kpi.change.text}</Prose></span>
                </p>
              )}
              <p className={styles.previous}><Prose>{kpi.previous}</Prose></p>
              {kpi.warnings.map((warning) => (
                <p key={warning} className={styles.warning}>
                  {warning}
                </p>
              ))}
            </li>
          )
        })}
      </ul>
      <p className={styles.unreported}>
        <strong>Total assets and total liabilities: Not reported.</strong> These filings give revenue and profit only.
      </p>
    </section>
  )
}
