import { lazy, Suspense, useEffect, useRef } from 'react'
import type { Analysis } from '../../data/analyze'
import { LogoMark } from '../../shared/brand/Logo'
import styles from './Chat.module.css'
import { useAssistant } from './store'

const loadChat = () => import('./Chat')
const Chat = lazy(loadChat)

/** The button docked to the right edge, and the drawer it opens. */
export function ChatButton({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const { open, used, setOpen } = useAssistant()
  const button = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (!open && wasOpen.current) button.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])
  useEffect(() => {
    // Fetched once the page is quiet, so the first question opens at once.
    const timer = setTimeout(() => void loadChat().catch(() => undefined), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <button ref={button} type="button" className={styles.dock} aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}>
        <LogoMark size={19} />
        <span>Ask FileSure</span>
      </button>
      {used && (
        <Suspense fallback={null}>
          <Chat analysis={analysis} ownFile={ownFile} />
        </Suspense>
      )}
    </>
  )
}
