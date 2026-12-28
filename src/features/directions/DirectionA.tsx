import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMargin, formatMoney } from '../../data/format'
import { Logo } from '../../shared/brand/Logo'
import { canRender3d } from '../../shared/glass/canRender3d'
import { SafeScene } from '../../shared/glass/SafeScene'
import { BigMoney } from '../../shared/ui/BigMoney'
import styles from './DirectionA.module.css'
import GlassBars from './GlassBars'
import { plainOverview, shortYear } from './plain'
import { WatchMini } from './WatchMini'

const GlassScene = lazy(() => import('./GlassScene'))

const arrive = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/** One hundred coins, with the ones the company keeps filled in. */
function Coins({ kept }: { kept: number }) {
  return (
    <svg className={styles.coins} viewBox="0 0 200 50" role="img" aria-label={`${kept} of 100 coins kept as profit`}>
      {Array.from({ length: 100 }, (_, index) => (
        <circle key={index} cx={Math.floor(index / 5) * 10 + 5} cy={(index % 5) * 10 + 5} r="3.600" data-kept={index < kept} />
      ))}
    </svg>
  )
}

export function DirectionA({ analysis }: { analysis: Analysis }) {
  const plain = plainOverview(analysis)
  const [use3d] = useState(canRender3d)
  const [year, setYear] = useState(plain?.record.year ?? 0)
  if (!plain) return <p>No yearly accounts in this file.</p>

  const { record, base, kept } = plain
  const Scene = use3d ? GlassScene : GlassBars
  const bars = <GlassBars points={analysis.trend} selectedYear={year} onSelect={setYear} />
  const picked = analysis.trend.find((point) => point.year === year)
  const revenueShare = base?.revenue && record.revenue ? base.revenue.inr / record.revenue.inr : 0
  const profitShare = base?.profit && record.profit ? base.profit.inr / record.profit.inr : 0

  return (
    <div className={styles.page}>
      <div className={styles.light} aria-hidden />
      <motion.header className={styles.top} {...arrive(0.1)}>
        <Logo />
        <p>
          {analysis.company.name}
          <span>Made-up sample</span>
        </p>
        <nav aria-label="Main">
          <Link to="/#story">Year by year</Link>
          <Link to="/#problems">Problems</Link>
        </nav>
      </motion.header>

      <main className={styles.main}>
        <motion.h1 {...arrive(0.2)}>{plain.headline}</motion.h1>

        <motion.section className={styles.scene} aria-label="The company in glass" {...arrive(0.35)}>
          <div className={styles.sceneBox}>
            <SafeScene fallback={bars}>
              <Suspense fallback={bars}>
                <Scene points={analysis.trend} selectedYear={year} onSelect={setYear} />
              </Suspense>
            </SafeScene>
          </div>
          <div className={styles.legend}>
            <span data-key="sales">Sales</span>
            <span data-key="profit">Profit inside</span>
            <span data-key="loss">Loss below the floor</span>
          </div>
          {picked && (
            <p className={styles.readout} aria-live="polite">
              <b>{shortYear(picked.label)}</b>
              {picked.missing
                ? 'No accounts filed in this data'
                : `Sales ${picked.revenue === null ? 'not reported' : formatMoney(picked.revenue)}, ${
                    picked.profit === null ? 'profit not reported' : `${picked.profit < 0 ? 'loss' : 'profit'} ${formatMoney(Math.abs(picked.profit))}`
                  }${picked.ifLikelyUnit ? ' as filed. The unit is in doubt.' : ''}`}
            </p>
          )}
        </motion.section>

        <motion.section className={styles.sales} {...arrive(0.5)}>
          <h2>Sales in {shortYear(record.label)}</h2>
          <BigMoney inr={record.revenue?.inr ?? 0} className={styles.huge} delay={0.5} />
          {base?.revenue && plain.salesChange && (
            <div className={styles.compare}>
              <p className={styles.change}>
                <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden />
                {plain.salesChange}
              </p>
              <div className={styles.before} style={{ width: `${revenueShare * 100}%` }} />
              <div className={styles.after} />
              <small>
                {shortYear(base.label)}: {formatMoney(base.revenue.inr)}
              </small>
            </div>
          )}
        </motion.section>

        <motion.section className={styles.watch} aria-labelledby="watch" {...arrive(0.8)}>
          <h2 id="watch">Three things to watch</h2>
          <WatchMini issues={analysis.issues} />
        </motion.section>

        {record.profit && (
          <motion.section className={styles.profit} {...arrive(0.65)}>
            <div>
              <h2>Profit</h2>
              <BigMoney inr={record.profit.inr} className={styles.medium} delay={0.65} />
              {plain.profitChange && (
                <p className={styles.change}>
                  <ArrowUpRight size={18} strokeWidth={2.6} aria-hidden />
                  {plain.profitChange}
                </p>
              )}
            </div>
            {base && (
              <div className={styles.columns} aria-hidden>
                <span style={{ height: `${profitShare * 100}%` }}>
                  <i>{shortYear(base.label).slice(-2)}</i>
                </span>
                <span>
                  <i>{shortYear(record.label).slice(-2)}</i>
                </span>
              </div>
            )}
          </motion.section>
        )}

        {kept !== null && kept > 0 && (
          <motion.section className={styles.margin} {...arrive(0.75)}>
            <p>
              Keeps <b>₹{kept}</b> of every ₹100 it earns
            </p>
            <Coins kept={kept} />
            <small>Profit margin {formatMargin((record.profit?.inr ?? 0) / (record.revenue?.inr ?? 1))}</small>
          </motion.section>
        )}
      </main>
    </div>
  )
}
