import { X } from 'lucide-react'
import { useMemo } from 'react'
import type { Analysis } from '../../data/analyze'
import { buildFacts } from '../../narrative/facts'
import { AnswerView } from './AnswerView'
import styles from './Pinned.module.css'
import { useAssistant } from './store'

/** Answers the visitor added to the Overview. Kept in this browser only. */
export function Pinned({ analysis }: { analysis: Analysis }) {
  const { pins, togglePin } = useAssistant()
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  if (pins.length === 0) return null
  return (
    <section className="section" aria-labelledby="pinned">
      <h2 id="pinned">Answers you saved</h2>
      <ul className={styles.list}>
        {pins.map((pin) => (
          <li key={pin.id} className="card">
            <div className={styles.top}>
              <h3>{pin.question}</h3>
              <button type="button" aria-label={`Remove: ${pin.question}`} onClick={() => togglePin(pin)}>
                <X size={19} aria-hidden />
              </button>
            </div>
            <p className={styles.kind}>{pin.fallback ? 'Answered by fixed rules' : 'AI explanation'}</p>
            {pin.answer && <AnswerView answer={pin.answer} analysis={analysis} facts={facts} />}
          </li>
        ))}
      </ul>
    </section>
  )
}
