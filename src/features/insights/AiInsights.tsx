import { ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { LIMITS } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { isReliable, marginOf } from '../../data/derive'
import { formatFy } from '../../data/format'
import { buildFacts } from '../../narrative/facts'
import { buildFindings } from '../../narrative/findings'
import { buildSignals, type Period, type Signal } from '../../narrative/period'
import { YearRadar } from '../../shared/charts'
import { Ring } from '../../shared/charts/Sparks'
import { LogoMark } from '../../shared/brand/Logo'
import { Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { Citations } from '../assistant/AnswerView'
import { Insights } from '../assistant/Insights'
import { useAssistant } from '../assistant/store'
import styles from './AiInsights.module.css'

const TONES: Record<Signal['kind'], string> = { Opportunity: 'accent', Strength: 'slate', Watch: 'warn', Check: 'bad' }

function YearsInProfit({ analysis }: { analysis: Analysis }) {
  const usable = analysis.company.years.filter((record) => isReliable(record) && record.profit !== null)
  const good = usable.filter((record) => (record.profit?.inr ?? 0) > 0).length
  if (usable.length === 0) return null
  const left = analysis.company.years.length - usable.length
  return (
    <div className={styles.score}>
      <h2>Years in profit</h2>
      <div>
        <Ring share={good / usable.length} size={118} width={13} />
        <p>
          <strong>{good}</strong>
          <span>of {usable.length}</span>
        </p>
      </div>
      <small>{left > 0 ? `${left} ${left === 1 ? 'year' : 'years'} left out: missing or in doubt` : 'Every year on file'}</small>
    </div>
  )
}

function Benchmark({ analysis, period }: { analysis: Analysis; period: Period }) {
  const { now, before } = period
  const years = analysis.company.years.filter(isReliable)
  const usable = before && isReliable(now) && isReliable(before)
  const axes = (
    [
      ['Revenue', (record: typeof now) => record.revenue?.inr ?? 0],
      ['Profit', (record: typeof now) => record.profit?.inr ?? 0],
      ['Margin', (record: typeof now) => marginOf(record) ?? 0],
    ] as const
  ).map(([name, pick]) => {
    const best = Math.max(...years.map(pick))
    const share = (record: typeof now) => (best > 0 ? Math.max(0, Math.round((pick(record) / best) * 100)) : 0)
    return { name, now: share(now), before: usable ? share(before) : 0 }
  })
  return (
    <Panel id="benchmark" title="Against its own best year" sub="100 is the company’s best. No other companies are in this file.">
      {usable ? (
        <>
          <YearRadar axes={axes} names={[formatFy(now.year), formatFy(before.year)]} height="19rem" />
          <table className="sr-only">
            <caption>Share of the best year, in percent</caption>
            <tbody>
              {axes.map((axis) => (
                <tr key={axis.name}>
                  <th scope="row">{axis.name}</th>
                  <td>
                    {formatFy(now.year)}: {axis.now}
                  </td>
                  <td>
                    {formatFy(before.year)}: {axis.before}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Choose two years with clear accounts at the top of the page.</p>
      )}
    </Panel>
  )
}

function AskBar({ analysis }: { analysis: Analysis }) {
  const ask = useAssistant((state) => state.ask)
  const [text, setText] = useState('')
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const cards = [facts.filter((fact) => fact.id === 'directors'), facts.filter((fact) => fact.id.startsWith('event') && /loan|shares/i.test(fact.text)).slice(0, 3)].filter((list) => list.length > 0)
  const titles = ['Who runs the company', 'Shares and loans']
  return (
    <Panel id="ask" title="Ask about these filings" sub="Every figure in an answer is checked against the file">
      <form
        className={styles.ask}
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          ask(text, analysis)
          setText('')
        }}
      >
        <LogoMark size={20} />
        <input value={text} maxLength={LIMITS.question} aria-label="Your question about the filings" placeholder="Ask about revenue, the loan or a missing year…" onChange={(event) => setText(event.target.value)} />
        <button type="submit" className="button" data-strong disabled={!text.trim()}>
          Ask <ArrowRight size={16} aria-hidden />
        </button>
      </form>
      <div className={kit.grid} data-even style={{ marginBottom: 0 }}>
        {cards.map((list, index) => (
          <article key={index} className={styles.card}>
            <Citations cited={list} />
            <h3>{list[0]?.id === 'directors' ? titles[0] : titles[1]}</h3>
            {list.map((fact) => (
              <p key={fact.id}>
                <Prose>{fact.text}</Prose>
              </p>
            ))}
          </article>
        ))}
      </div>
    </Panel>
  )
}

export function AiInsights({ analysis, period, ownFile }: { analysis: Analysis; period: Period | null; ownFile: boolean }) {
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const signals: Signal[] = [
    ...(period ? buildSignals(period) : []),
    ...findings.filter((finding) => finding.serious).slice(0, 3).map((finding): Signal => ({ title: finding.short, detail: finding.meaning, kind: 'Check', href: `/quality#${finding.id}` })),
  ].slice(0, 5)
  return (
    <>
      <h1 className="sr-only">AI insights</h1>
      <div className={`${kit.panel} ${styles.hero}`}>
        <YearsInProfit analysis={analysis} />
        <Insights analysis={analysis} ownFile={ownFile} />
      </div>
      <div className={kit.grid} data-even>
        {period && <Benchmark analysis={analysis} period={period} />}
        <Panel id="signals" title="Risks and opportunities" sub="From fixed rules, not AI">
          {signals.length === 0 && <p>Nothing stands out in these filings.</p>}
          <ul className={kit.rows}>
            {signals.map((signal) => (
              <li key={signal.title}>
                <Link to={signal.href} data-tone={TONES[signal.kind]}>
                  <span>
                    <strong>{signal.title}</strong>
                    <small>
                      <Prose>{signal.detail}</Prose>
                    </small>
                  </span>
                  <span className={kit.badge} data-tone={signal.kind === 'Strength' ? 'plain' : signal.kind === 'Watch' ? 'warn' : signal.kind === 'Check' ? 'bad' : 'accent'}>
                    {signal.kind}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <AskBar analysis={analysis} />
    </>
  )
}
