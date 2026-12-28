import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatCount, formatShort } from '../../data/format'
import { fundingOf } from '../../data/funding'
import { buildFindings } from '../../narrative/findings'
import { StackChart } from '../../shared/charts'
import { SparkLine, SplitBar } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, notInFilings, Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { ExplainButton } from '../assistant/ExplainButton'
import { FundingTable } from './FundingTable'
import styles from './money.module.css'

type Line = [name: string, value: string | null, note?: string]

function Ledger({ title, lines }: { title: string; lines: Line[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <div className={kit.scroll} tabIndex={0} role="region" aria-label={title}>
        <table className={kit.table}>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" data-num>From the filings</th>
            </tr>
          </thead>
          <tbody>
            {lines.map(([name, value, note]) => (
              <tr key={name}>
                <th scope="row">
                  {name}
                  {note && <small className={styles.small}>{note}</small>}
                </th>
                <td data-num data-none={value === null}>
                  {value ?? 'Not reported'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** The filings hold no balance sheet, so this page shows the parts of one that other filings record, and names the rest. */
export function BalanceSheet({ analysis }: { analysis: Analysis }) {
  const { company } = analysis
  const { entries, paidIn, borrowed, repaid, raised, sharesIssued } = fundingOf(company)
  const loanProblem = buildFindings(analysis).find((finding) => finding.check === 'dates' && finding.serious)
  const years = [...new Set([...company.years.map((record) => record.year), ...entries.map((entry) => entry.year)])].sort((a, b) => a - b)
  const upTo = (year: number, kinds: string[]) => entries.filter((entry) => entry.year <= year && kinds.includes(entry.kind)).reduce((sum, entry) => sum + entry.inr, 0)
  const points = years.map((year) => ({ year, lower: upTo(year, ['capital', 'shares']), upper: upTo(year, ['loan']) })).slice(-12)
  const newShares = entries.filter((entry) => entry.kind === 'shares').reduce((sum, entry) => sum + entry.inr, 0)

  return (
    <>
      <h1 className="sr-only">Balance sheet</h1>
      <KpiRow count={4}>
        {raised > 0 ? (
          <KpiCard kpi={{ label: 'Paid in for shares', value: formatShort(paidIn), loss: false, badge: null, note: 'Starting capital and new shares' }}>
            <SparkLine color="#c85a32" values={points.map((point) => point.lower)} />
          </KpiCard>
        ) : (
          <KpiCard kpi={notInFilings('Paid in for shares', 'No share filings')} />
        )}
        <KpiCard
          kpi={
            borrowed > 0
              ? { label: 'Loans registered', value: formatShort(borrowed), loss: false, badge: loanProblem ? { text: 'Dates don’t add up', spoken: loanProblem.title, tone: 'warn' } : null, note: repaid > 0 ? `${formatShort(repaid)} marked repaid` : 'No repayment on file' }
              : notInFilings('Loans registered', 'No loan filings')
          }
        >
          {borrowed > 0 && <SplitBar parts={[{ inr: borrowed, color: '#3f3e46' }]} />}
        </KpiCard>
        <KpiCard
          kpi={
            sharesIssued !== null
              ? { label: 'New shares sold', value: formatCount(sharesIssued), loss: false, badge: { text: `${formatShort(newShares / sharesIssued)} each`, spoken: `${formatShort(newShares / sharesIssued)} a share`, tone: 'accent' }, note: `Raised ${formatShort(newShares)}` }
              : notInFilings('New shares sold', 'No share allotments')
          }
        />
        <KpiCard kpi={notInFilings('Total assets', 'No balance sheet in this file')} />
      </KpiRow>

      <div className={kit.grid}>
        <Panel id="raised" title="Money raised to date" sub="Adds up every share and loan filing. Repayments are not taken off." tools={<ExplainButton analysis={analysis} question="How did the company raise money?" />}>
          {raised > 0 ? <StackChart points={points} names={['Paid in for shares', 'Loans registered']} label="Money raised to date" height="19rem" /> : <p className={styles.empty}>No share or loan filings in this file.</p>}
        </Panel>
        <Panel id="loans" title="Is anything still owed?">
          {borrowed === 0 ? (
            <p>No loan is registered in these filings.</p>
          ) : (
            <>
              <p className={styles.answer}>{loanProblem ? 'We can’t say.' : repaid >= borrowed ? 'Not going by these filings.' : `Up to ${formatShort(borrowed - repaid)}.`}</p>
              <dl className={styles.owed}>
                <div>
                  <dt>Loans registered</dt>
                  <dd>{formatShort(borrowed)}</dd>
                  <span aria-hidden><i style={{ width: '100%', background: 'var(--slate-1)' }} /></span>
                </div>
                <div>
                  <dt>Marked repaid</dt>
                  <dd>{formatShort(repaid)}</dd>
                  <span aria-hidden><i style={{ width: `${Math.min(100, (repaid / borrowed) * 100)}%` }} /></span>
                </div>
              </dl>
              {loanProblem && (
                <div className={styles.doubt}>
                  <p>
                    <strong>{loanProblem.title}.</strong> <Prose>{loanProblem.meaning}</Prose>
                  </p>
                  {loanProblem.possible && (
                    <p>
                      <strong>Possible explanation:</strong> <Prose>{loanProblem.possible}</Prose>
                    </p>
                  )}
                  <Link to={`/quality#${loanProblem.id}`}>See the dates</Link>
                </div>
              )}
            </>
          )}
        </Panel>
      </div>

      <Panel id="ledger" title="Balance sheet lines" sub="Most lines are not in this file. We say so instead of guessing.">
        <div className={styles.ledger}>
          <Ledger
            title="Assets"
            lines={[
              ['Property and equipment', null],
              ['Stock', null],
              ['Money customers owe', null],
              ['Cash in the bank', null],
              ['Total assets', null],
            ]}
          />
          <Ledger
            title="Owners’ money and debts"
            lines={[
              ['Paid in for shares', paidIn > 0 ? formatShort(paidIn) : null],
              ['Profits kept in the business', null],
              ['Bank loans', borrowed > 0 ? formatShort(borrowed) : null, repaid > 0 ? `${formatShort(repaid)} marked repaid` : undefined].filter((item) => item !== undefined) as Line,
              ['Money owed to suppliers', null],
              ['Total', null],
            ]}
          />
        </div>
        {entries.length > 0 && (
          <div className={styles.source}>
            <h3>The filings behind these figures</h3>
            <FundingTable entries={entries} />
          </div>
        )}
      </Panel>
    </>
  )
}
