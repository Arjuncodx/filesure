import { Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { askServer } from '../../ai/client'
import type { FailReason, Insight } from '../../ai/contract'
import { insightsByRules } from '../../ai/rules'
import type { Analysis } from '../../data/analyze'
import { buildFacts } from '../../narrative/facts'
import { Prose } from '../../shared/ui/Prose'
import { FactLinks } from './AnswerView'
import styles from './Insights.module.css'

type State = { status: 'idle' | 'loading' } | { status: 'ready'; insights: Insight[]; fallback: FailReason | null }

/** Kept while the page is open, so moving between pages does not ask Gemini again. */
const saved = new WeakMap<Analysis, State>()

/** Three AI insights. A visitor's own file is only sent when they press the button. */
export function Insights({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const [state, setState] = useState<State>(() => saved.get(analysis) ?? { status: 'idle' })
  const section = useRef<HTMLElement>(null)

  const load = useMemo(
    () => () => {
      setState({ status: 'loading' })
      const finish = (insights: Insight[], fallback: FailReason | null) => {
        const next: State = { status: 'ready', insights, fallback }
        if (!fallback) saved.set(analysis, next)
        setState(next)
      }
      void askServer({ kind: 'insights', question: '', history: [] }, facts, (event) => {
        if (event.type === 'insights') finish(event.insights, null)
        if (event.type === 'error') finish(insightsByRules(analysis, facts), event.reason)
      })
    },
    [analysis, facts],
  )

  useEffect(() => {
    if (ownFile || state.status !== 'idle' || !section.current || !('IntersectionObserver' in window)) return
    // Asks only when the section is about to be seen.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        watcher.disconnect()
        load()
      },
      { rootMargin: '200px' },
    )
    watcher.observe(section.current)
    return () => watcher.disconnect()
  }, [ownFile, state.status, load])

  if (facts.length === 0) return null
  const ready = state.status === 'ready'
  return (
    <section ref={section} className="section" aria-labelledby="insights" aria-busy={state.status === 'loading'}>
      <div className={styles.top}>
        <h2 id="insights">What stands out</h2>
        {ready && state.fallback === null && (
          <span className="tag">
            <Sparkles size={14} aria-hidden /> AI explanation
          </span>
        )}
        {ready && state.fallback !== null && (
          <span className="tag" data-tone="warn">
            AI is not available. These come from fixed rules.
          </span>
        )}
      </div>
      {state.status === 'idle' && ownFile ? (
        <div className={`card ${styles.ask}`}>
          <p>Gemini can point out three things. The figures and names in your file would be sent to Google, which may use them to improve its products.</p>
          <button type="button" className="button" data-strong onClick={load}>
            <Sparkles size={17} aria-hidden /> Show insights
          </button>
        </div>
      ) : (
        <ul className={styles.list}>
          {ready
            ? state.insights.map((insight) => (
                <li key={insight.title} className="card">
                  <h3>{insight.title}</h3>
                  <p>
                    <Prose>{insight.text}</Prose>
                  </p>
                  <FactLinks cited={insight.factIds.flatMap((id) => facts.find((fact) => fact.id === id) ?? []).slice(0, 2)} />
                </li>
              ))
            : [0, 1, 2].map((index) => (
                <li key={index} className={`card ${styles.loading}`}>
                  <span className="sr-only">{index === 0 ? 'Reading the filings…' : ''}</span>
                  <i /> <i /> <i />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
