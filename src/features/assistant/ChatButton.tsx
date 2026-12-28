import { Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import type { Analysis } from '../../data/analyze'
import styles from './Chat.module.css'
import { useAssistant } from './store'

const loadChat = () => import('./Chat')
const Chat = lazy(loadChat)

interface Props {
  analysis: Analysis
  ownFile: boolean
  /** Styles for a button that sits in the page. Without it, the button floats. */
  className?: string | undefined
  /** Shows the three AI insights inside the chat. */
  insights?: boolean
}

export function ChatButton({ analysis, ownFile, className = styles.orb, insights = false }: Props) {
  const open = useAssistant((state) => state.open)
  const used = useAssistant((state) => state.used)
  const setOpen = useAssistant((state) => state.setOpen)
  const orb = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (!open && wasOpen.current) orb.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])
  useEffect(() => {
    // Fetched once the page is quiet, so the first question opens at once.
    const timer = setTimeout(() => void loadChat().catch(() => undefined), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <button ref={orb} type="button" className={className} aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}>
        <Sparkles size={className === styles.orb ? 22 : 20} aria-hidden />
        <span>Ask about this company</span>
      </button>
      {used && (
        <Suspense fallback={null}>
          <Chat analysis={analysis} ownFile={ownFile} insights={insights} />
        </Suspense>
      )}
    </>
  )
}
