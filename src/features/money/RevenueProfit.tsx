import { useState } from 'react'
import type { Analysis } from '../../data/analyze'
import { impliedCosts, isReliable, marginOf } from '../../data/derive'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { amountKpi, costsKpi, marginKpi, type Badge, type Period } from '../../narrative/period'
import { keptFrom100 } from '../../narrative/plain'
import { Bridge, ProfitChart } from '../../shared/charts'
import type { Step } from '../../shared/charts/Bridge'
import { MiniGauge, SparkBars, SparkLine } from '../../shared/charts/Sparks'
import { BadgeLabel, KpiCard, KpiRow, Panel, Switch } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { ExplainButton } from '../assistant/ExplainButton'
import styles from './money.module.css'

function yearSteps(record: YearRecord): Step[] | null {
  const costs = impliedCosts(record)
  if (!record.revenue || !record.profit || costs === null) return null
  const loss = record.profit.inr < 0
  return [
    { name: 'Revenue', inr: record.revenue.inr, total: true, tone: 'copper' },
    { name: 'All costs', inr: -costs, tone: 'slate', note: 'Worked out as revenue minus profit. The filings do not list the costs.' },
    { name: loss ? 'Loss' : 'Profit', inr: record.profit.inr, total: true, tone: loss ? 'bad' : 'bronze' },
  ]
}

function changeSteps({ now, before }: Period): Step[] | null {
  if (!before || !isReliable(now) || !isReliable(before)) return null
  const [costs, was] = [impliedCosts(now), impliedCosts(before)]
  if (!now.revenue || !before.revenue || !now.profit || !before.profit || costs === null || was === null) return null
  const [sales, spent] = [now.revenue.inr - before.revenue.inr, was - costs]
  const tone = (inr: number) => (inr < 0 ? ('bad' as const) : ('bronze' as const))
  return [
    { name: `Profit ${formatFy(before.year)}`, inr: before.profit.inr, total: true, tone: tone(before.profit.inr) },
    { name: sales < 0 ? 'Less revenue' : 'More revenue', inr: sales, tone: 'copper' },
    { name: spent < 0 ? 'More costs' : 'Less costs', inr: spent, tone: 'slate', note: 'Costs are revenue minus profit.' },
    { name: `Profit ${formatFy(now.year)}`, inr: now.profit.inr, total: true, tone: tone(now.profit.inr) },
  ]
}

function BridgePanel({ period }: { period: Period }) {
  const [view, setView] = useState<'year' | 'change'>('year')
  const change = changeSteps(period)
  const steps = view === 'change' ? change : yearSteps(period.now)
  const { now, before } = period
  return (
    <Panel
      id="bridge"
      title={view === 'year' ? `From revenue to profit, ${formatFyLong(now.year)}` : `Why profit changed, ${formatFy(before?.year ?? now.year)} to ${formatFy(now.year)}`}
      sub={now.unitSuspicion ? 'Shown as filed. The unit looks wrong.' : 'Costs are worked out: revenue minus profit'}
      tools={before && <Switch label="Bridge" value={view} onChange={setView} options={[['year', 'This year'], ['change', `Since ${formatFy(before.year)}`]]} />}
    >
      {steps ? (
        <Bridge steps={steps} label="Bridge from revenue to profit" height="21rem" />
      ) : (
        <p className={styles.empty}>
          {now.status === 'missing' ? `There are no accounts for ${formatFyLong(now.year)} in the data.` : view === 'change' ? 'These two years can’t be compared. One is missing or its unit is in doubt.' : 'Revenue or profit is not reported for this year.'}
        </p>
      )}
    </Panel>
  )
}

/** Costs and profit out of every ₹100, one bar per year. */
function Hundred({ years }: { years: YearRecord[] }) {
  const rows = years.filter((record) => marginOf(record) !== null).slice(-6).toReversed()
  return (
    <Panel id="hundred" title="Where every ₹100 of revenue goes" sub="Latest years with accounts">
      <ul className={styles.hundred}>
        {rows.map((record) => {
          const margin = marginOf(record) ?? 0
          return (
            <li key={record.year}>
              <p>
                <span>{formatFyLong(record.year)}</span>
                <strong data-loss={margin < 0}>
                  {keptFrom100(Math.abs(margin))} {margin < 0 ? 'lost' : 'kept'}
                </strong>
              </p>
              <span className={styles.track} data-loss={margin < 0} aria-hidden>
                <i style={{ width: `${Math.min(100, Math.abs(margin) * 100)}%` }} />
              </span>
            </li>
          )
        })}
      </ul>
      <p className={kit.note}>The rest went on costs. The filings do not split costs, or revenue by product.</p>
    </Panel>
  )
}

function SummaryTable({ period }: { period: Period }) {
  const { now, before } = period
  const money = (inr: number | null | undefined) => (
    <td data-num data-none={inr === null || inr === undefined} data-loss={(inr ?? 0) < 0}>
      {inr === null || inr === undefined ? 'Not reported' : formatShort(inr)}
    </td>
  )
  const percent = (share: number | null) => (
    <td data-num data-none={share === null} data-loss={(share ?? 0) < 0}>
      {share === null ? 'Not reported' : formatMargin(share)}
    </td>
  )
  const badge = (item: Badge | null) => <td data-num>{item ? <BadgeLabel badge={item} /> : <span className="sr-only">No change to show</span>}</td>
  return (
    <Panel id="summary" title="Annual summary">
      <div className={kit.scroll} tabIndex={0} role="region" aria-label="Annual summary table">
        <table className={kit.table}>
          <thead>
            <tr>
              <th scope="col">Line</th>
              <th scope="col" data-num>{formatFy(now.year)}</th>
              {before && <th scope="col" data-num>{formatFy(before.year)}</th>}
              <th scope="col" data-num>Change</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Revenue</th>
              {money(now.revenue?.inr)}
              {before && money(before.revenue?.inr)}
              {badge(amountKpi(period, 'revenue').badge)}
            </tr>
            <tr>
              <th scope="row">
                Costs <small className={styles.small}>Revenue minus profit</small>
              </th>
              {money(impliedCosts(now))}
              {before && money(impliedCosts(before))}
              {badge(costsKpi(period).badge)}
            </tr>
            <tr>
              <th scope="row">Materials, staff, tax, EBITDA</th>
              {money(null)}
              {before && money(null)}
              {badge(null)}
            </tr>
            <tr data-total>
              <th scope="row">Profit</th>
              {money(now.profit?.inr)}
              {before && money(before.profit?.inr)}
              {badge(amountKpi(period, 'profit').badge)}
            </tr>
            <tr>
              <th scope="row">Profit margin</th>
              {percent(marginOf(now))}
              {before && percent(marginOf(before))}
              {badge(marginKpi(period).badge)}
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

export function RevenueProfit({ analysis, period }: { analysis: Analysis; period: Period }) {
  const points = analysis.trend.filter((point) => point.year <= period.now.year).slice(-7)
  const { years } = analysis.company
  const margin = marginOf(period.now)
  const top = [0.2, 0.5, 1].find((limit) => (margin ?? 0) <= limit) ?? 1
  return (
    <>
      <h1 className="sr-only">Revenue and profit</h1>
      <KpiRow count={4}>
        <KpiCard kpi={amountKpi(period, 'revenue')}>
          <SparkBars values={points.map((point) => point.revenue)} />
        </KpiCard>
        <KpiCard kpi={costsKpi(period)}>
          <SparkLine color="#3f3e46" values={points.map((point) => (point.ifLikelyUnit || point.revenue === null || point.profit === null ? null : point.revenue - point.profit))} />
        </KpiCard>
        <KpiCard kpi={amountKpi(period, 'profit')}>
          <SparkLine values={points.map((point) => (point.ifLikelyUnit ? null : point.profit))} />
        </KpiCard>
        <KpiCard kpi={marginKpi(period)}>{margin !== null && <MiniGauge share={margin / top} title={`Gauge from 0% to ${top * 100}%`} />}</KpiCard>
      </KpiRow>
      <div className={kit.grid}>
        <BridgePanel period={period} />
        <Hundred years={years} />
      </div>
      <div className={kit.grid} data-even>
        <Panel id="margin-trend" title="Profit and margin by year" tools={<ExplainButton analysis={analysis} question="Explain how much of its revenue the company keeps as profit" />}>
          <ProfitChart points={analysis.trend.slice(-12)} height="10.5rem" />
        </Panel>
        <SummaryTable period={period} />
      </div>
    </>
  )
}
