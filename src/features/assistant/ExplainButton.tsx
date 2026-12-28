import { Sparkles } from 'lucide-react'
import type { Analysis } from '../../data/analyze'
import styles from './ExplainButton.module.css'
import { useAssistant } from './store'

/** Opens the chat and asks one ready-made question about the item beside it. */
export function ExplainButton({ question, analysis, onDark = false }: { question: string; analysis: Analysis; onDark?: boolean }) {
  const ask = useAssistant((state) => state.ask)
  return (
    <button type="button" className={styles.explain} data-dark={onDark} title={question} onClick={() => ask(question, analysis)}>
      <Sparkles size={16} aria-hidden />
      Explain simply
    </button>
  )
}
