import type { Analysis } from '../../data/analyze'
import { LogoMark } from '../../shared/brand/Logo'
import styles from './ExplainButton.module.css'
import { useAssistant } from './store'

/** Opens the chat and asks one ready-made question about the item beside it. */
export function ExplainButton({ question, analysis }: { question: string; analysis: Analysis }) {
  const ask = useAssistant((state) => state.ask)
  return (
    <button type="button" className={styles.explain} title={question} onClick={() => ask(question, analysis)}>
      <LogoMark size={15} />
      Explain
    </button>
  )
}
