import type { Analysis } from '../../data/analyze'
import { summarize } from '../../data/story'
import { Prose } from '../../shared/ui/Prose'
import { Attention } from './Attention'
import { KpiPanel } from './KpiPanel'
import styles from './Overview.module.css'
import { Problems } from './Problems'
import { TrendPanel } from './TrendPanel'
import { YearStory } from './YearStory'

interface Props {
  analysis: Analysis
  year: number | null
  onSelectYear: (year: number) => void
}

export function Overview({ analysis, year, onSelectYear }: Props) {
  const { company, trend, story, checks, issues } = analysis
  const summary = summarize(company, year)
  return (
    <>
      <section id="glance" className={styles.glance} aria-label="At a glance">
        <div className={styles.summary} aria-live="polite">
          <p className={styles.sentence}><Prose>{summary.sentence}</Prose></p>
          {summary.note && <p className={styles.note}><Prose>{summary.note}</Prose></p>}
        </div>
        {year !== null && <KpiPanel years={company.years} year={year} />}
        <div className={styles.row} data-single={year === null}>
          {year !== null && <TrendPanel points={trend} selectedYear={year} onSelectYear={onSelectYear} />}
          <Attention issues={issues} />
        </div>
      </section>
      <YearStory story={story} />
      <Problems issues={issues} checks={checks} />
    </>
  )
}
