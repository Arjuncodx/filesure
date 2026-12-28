import type { Analysis } from '../../data/analyze'
import { runningProfit } from '../../data/derive'
import { formatFy, formatShort, joinWords } from '../../data/format'
import { fundingOf } from '../../data/funding'
import { Bridge } from '../../shared/charts'
import type { Step } from '../../shared/charts/Bridge'
import { SparkBars, SparkLine } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, notInFilings, Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { ExplainButton } from '../assistant/ExplainButton'
import { FundingTable } from './FundingTable'
import styles from './money.module.css'

const STEP: Record<string, [string, Step['tone']]> = {
  capital: ['Start', 'bronze'],
  shares: ['Shares', 'copper'],
  loan: ['Loan in', 'copper'],
  repaid: ['Loan out', 'slate'],
}

/** The filings hold no cash flow statement. This shows the money movements they do record, and the profits beside them. */
export function CashFlow({ analysis }: { analysis: Analysis }) {
  const { company } = analysis
  const { entries, raised, repaid } = fundingOf(company)
  const running = runningProfit(company.years)
  const counted = running.filter((item) => item.total !== null)
  const total = counted.at(-1)?.total ?? null
  const left = running.filter((item) => item.total === null).map((item) => formatFy(item.year))
  const doubtful = entries.some((entry) => entry.dateInDoubt)

  // One bar per kind, so a company with many filings still fits.
  const steps = Object.entries(STEP).flatMap(([kind, [name, tone]]): Step[] => {
    const inr = entries.filter((entry) => entry.kind === kind).reduce((sum, entry) => sum + entry.inr, 0)
    return inr === 0 ? [] : [{ name, inr: kind === 'repaid' ? -inr : inr, tone }]
  })
  const net: Step = { name: 'Net', inr: raised - repaid, total: true, tone: 'bronze' }
  const recent = running.slice(-9)
  const largest = Math.max(1, ...recent.map((item) => Math.abs(item.profit ?? 0)))

  return (
    <>
      <h1 className="sr-only">Cash flow</h1>
      <KpiRow count={4}>
        <KpiCard kpi={raised > 0 ? { label: 'Money raised', value: formatShort(raised), loss: false, badge: null, note: 'Shares and loans, all years' } : notInFilings('Money raised', 'No share or loan filings')}>
          <SparkBars values={entries.filter((entry) => entry.kind !== 'repaid').map((entry) => entry.inr)} />
        </KpiCard>
        <KpiCard
          kpi={
            repaid > 0
              ? { label: 'Marked repaid', value: formatShort(repaid), loss: false, badge: doubtful ? { text: 'Date looks wrong', spoken: 'The repayment date looks wrong', tone: 'warn' } : null, note: 'Loan filings, all years' }
              : notInFilings('Marked repaid', 'No repayment on file')
          }
        />
        <KpiCard
          kpi={total === null ? notInFilings('Profits added up', 'No usable accounts') : { label: total < 0 ? 'Losses added up' : 'Profits added up', value: formatShort(Math.abs(total)), loss: total < 0, badge: null, note: left.length > 0 ? `Leaves out ${joinWords(left.slice(-3))}` : `${counted.length} years` }}
        >
          <SparkLine values={running.map((item) => item.total)} />
        </KpiCard>
        <KpiCard kpi={notInFilings('Cash from operations', 'No cash flow statement here')} />
      </KpiRow>

      <div className={kit.grid}>
        <Panel id="moves" title="Money in from owners and lenders" sub="Every share and loan filing since the start" tools={<ExplainButton analysis={analysis} question="Is the loan paid back?" />}>
          {steps.length > 0 ? <Bridge steps={[...steps, net]} label="Money in and out" height="20rem" /> : <p className={styles.empty}>No share or loan filings in this file.</p>}
          {doubtful && <p className={kit.note}>The loan was marked repaid before it was registered. We show both as filed.</p>}
        </Panel>
        <Panel id="earned" title="Profit and loss, year by year" sub={total === null ? undefined : `${formatShort(total)} in total`}>
          <ul className={styles.earned}>
            {recent.toReversed().map((item) => (
              <li key={item.year}>
                <span>{formatFy(item.year)}</span>
                <span className={styles.lane} aria-hidden>
                  {item.profit !== null && <i data-loss={item.profit < 0} style={{ width: `${(Math.abs(item.profit) / largest) * 100}%` }} />}
                </span>
                <strong data-loss={(item.profit ?? 0) < 0} data-none={item.profit === null}>
                  {item.profit === null ? 'Left out' : formatShort(item.profit)}
                </strong>
              </li>
            ))}
          </ul>
          <p className={kit.note}>Profit is not cash. Customers may pay later, and stock ties money up.</p>
        </Panel>
      </div>

      <div className={kit.grid} data-even>
        <Panel id="filings" title="The filings behind these figures">
          {entries.length > 0 ? <FundingTable entries={entries} /> : <p>None in this file.</p>}
        </Panel>
        <Panel id="absent" title="Cash flow statement">
          <div className={kit.scroll} tabIndex={0} role="region" aria-label="Cash flow statement">
            <table className={kit.table}>
              <thead>
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col" data-num>From the filings</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Cash from daily business', null],
                  ['Spent on equipment and property', null],
                  ['From owners and lenders, net', entries.length > 0 ? formatShort(raised - repaid) : null],
                  ['Days to turn stock into cash', null],
                  ['Cash in the bank', null],
                ].map(([name, value]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td data-num data-none={value === null}>
                      {value ?? 'Not reported'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  )
}
