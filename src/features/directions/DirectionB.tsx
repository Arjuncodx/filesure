import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMoney } from '../../data/format'
import { Logo } from '../../shared/brand/Logo'
import { BigMoney } from '../../shared/ui/BigMoney'
import styles from './DirectionB.module.css'
import { plainOverview, shortYear } from './plain'
import { WatchMini } from './WatchMini'

/** "The filing drawer": every year is a filed sheet pulled out of the drawer by the size of its sales. */
export function DirectionB({ analysis }: { analysis: Analysis }) {
  const plain = plainOverview(analysis)
  const [year, setYear] = useState(plain?.record.year ?? 0)
  if (!plain) return <p>No yearly accounts in this file.</p>
  const { trend } = analysis
  const { record, kept } = plain
  const tallest = Math.max(1, ...trend.map((point) => point.revenue ?? 0))
  const picked = trend.find((point) => point.year === year)

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Logo sheet="#F4F7EE" step="#0C3B2D" />
        <p>{analysis.company.name} (made-up sample)</p>
        <nav aria-label="Main">
          <Link to="/#story">Year by year</Link>
          <Link to="/#problems">Problems</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <div className={styles.lead}>
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {plain.headline}
          </motion.h1>
          <div className={styles.sales}>
            <h2>Sales in {shortYear(record.label)}</h2>
            <BigMoney inr={record.revenue?.inr ?? 0} className={styles.huge} delay={0.3} />
            {plain.salesChange && (
              <p className={styles.change}>
                <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden />
                {plain.salesChange}
              </p>
            )}
          </div>
        </div>

        <section className={styles.drawer} aria-label="Sales by year">
          {trend.map((point, index) => {
            const doubt = point.ifLikelyUnit !== null
            const loss = (point.profit ?? 0) < 0
            const share = (point.revenue ?? 0) / tallest
            const profitShare = point.revenue && !loss ? (point.profit ?? 0) / point.revenue : 0
            return (
              <button
                key={point.year}
                type="button"
                className={styles.file}
                data-kind={point.missing ? 'missing' : doubt ? 'doubt' : loss ? 'loss' : point === trend.at(-1) ? 'latest' : 'plain'}
                aria-pressed={point.year === year}
                aria-label={`${point.label}: ${point.missing ? 'no accounts filed in this data' : point.revenue === null ? 'not reported' : formatMoney(point.revenue)}${doubt ? ', unit in doubt' : ''}`}
                style={{ '--share': share, '--profit': profitShare } as React.CSSProperties}
                onClick={() => setYear(point.year)}
              >
                <span className={styles.space}>
                  <span className={styles.value}>
                    {point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}
                    {doubt && <b>Unit in doubt</b>}
                    {loss && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
                  </span>
                  <motion.span
                    className={styles.sheet}
                    initial={{ clipPath: 'inset(100% 0 0 0)' }}
                    animate={{ clipPath: 'inset(0% 0 0 0)' }}
                    transition={{ duration: 0.7, delay: 0.25 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className={styles.band} />
                  </motion.span>
                </span>
                <span className={styles.year}>{shortYear(point.label)}</span>
              </button>
            )
          })}
        </section>

        <section className={styles.foot}>
          <p className={styles.picked} aria-live="polite">
            {picked && (
              <>
                <b>{shortYear(picked.label)}</b>{' '}
                {picked.missing || picked.profit === null
                  ? 'Nothing to show: no accounts in this data.'
                  : `${picked.profit < 0 ? 'Loss' : 'Profit'} of ${formatMoney(Math.abs(picked.profit))}${picked.ifLikelyUnit ? ' as filed, unit in doubt.' : '.'}`}
              </>
            )}
          </p>
          {kept !== null && (
            <p className={styles.kept}>
              Keeps <b>₹{kept}</b> of every ₹100 it earns
            </p>
          )}
          <div className={styles.watch}>
            <WatchMini issues={analysis.issues} />
          </div>
        </section>
      </main>
    </div>
  )
}
