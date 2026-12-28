import { ArrowUp, Pin, PinOff, RotateCcw, Sparkles, Square, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LIMITS, type FailReason } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { buildFacts, type Fact } from '../../narrative/facts'
import { shortYear } from '../../narrative/plain'
import { AnswerView } from './AnswerView'
import styles from './Chat.module.css'
import { useAssistant, type Reply } from './store'

const WHY: Record<FailReason, string> = {
  'no-key': 'AI is not set up here, so this answer comes from fixed rules.',
  limit: 'AI has reached its limit for now, so this answer comes from fixed rules.',
  rejected: 'The AI answer had a figure we could not confirm, so we used fixed rules instead.',
  failed: 'AI did not reply, so this answer comes from fixed rules.',
}

/** Questions that this company's own data can answer. */
function suggestionsFor({ company }: Analysis): string[] {
  const { years, events } = company
  const good = years.filter((record) => record.revenue && !record.unitSuspicion)
  const label = (record: (typeof years)[number] | undefined) => (record ? shortYear(record.label) : '')
  const loss = good.find((record) => (record.profit?.inr ?? 0) < 0 && record !== good[0]) ?? good.find((record) => (record.profit?.inr ?? 0) < 0)
  const doubt = years.find((record) => record.unitSuspicion)
  return [
    good.length > 1 ? `Compare ${label(good.at(-2))} and ${label(good.at(-1))}` : 'How did the company do?',
    ...(loss ? [`What happened in ${label(loss)}?`] : []),
    ...(doubt ? [`Why does ${label(doubt)} look wrong?`] : []),
    ...(events.some((event) => /loan/i.test(event.filing.form)) ? ['Is the loan paid back?'] : []),
    'எல்லா ஆண்டுகளிலும் விற்பனை எப்படி இருந்தது?',
  ].slice(0, 5)
}

function ReplyCard({ reply, analysis, facts, onFollow }: { reply: Reply; analysis: Analysis; facts: Fact[]; onFollow: () => void }) {
  const { ask, pins, togglePin } = useAssistant()
  const pinned = pins.some((pin) => pin.id === reply.id)
  const waiting = reply.status === 'thinking' || reply.status === 'checking'
  return (
    <li>
      <p className={styles.question}>{reply.question}</p>
      <div className={styles.reply}>
        {waiting && (
          <p className={styles.waiting}>
            <i aria-hidden />
            {reply.status === 'thinking' ? 'Reading the filings…' : 'Checking every figure…'}
          </p>
        )}
        {reply.status === 'stopped' && <p>Stopped.</p>}
        {reply.answer && (
          <>
            <p className={styles.kind} data-rules={reply.fallback !== null}>
              {reply.fallback ? WHY[reply.fallback] : <><Sparkles size={15} aria-hidden /> AI explanation</>}
            </p>
            <AnswerView answer={reply.answer} analysis={analysis} facts={facts} onFollow={onFollow} />
          </>
        )}
        {!waiting && (
          <div className={styles.actions}>
            {reply.answer && (
              <button type="button" aria-pressed={pinned} onClick={() => togglePin(reply)}>
                {pinned ? <PinOff size={16} aria-hidden /> : <Pin size={16} aria-hidden />}
                {pinned ? 'Remove from Overview' : 'Add to Overview'}
              </button>
            )}
            {(reply.status === 'stopped' || reply.fallback) && (
              <button type="button" onClick={() => ask(reply.question, analysis)}>
                <RotateCcw size={16} aria-hidden />
                Try again
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

export function Chat({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const { open, replies, setOpen, ask, stop } = useAssistant()
  const [text, setText] = useState('')
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const suggestions = useMemo(() => suggestionsFor(analysis), [analysis])
  const field = useRef<HTMLTextAreaElement>(null)
  const orb = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const last = replies.at(-1)
  const busy = last?.status === 'thinking' || last?.status === 'checking'

  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) field.current?.focus({ preventScroll: true })
    else if (wasOpen.current) orb.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>('li:last-child')
    if (list.current && item) list.current.scrollTop = item.offsetTop - 12
  }, [last?.id, last?.status])

  const close = () => setOpen(false)
  const send = () => {
    if (!text.trim() || busy) return
    ask(text, analysis)
    setText('')
  }

  return (
    <>
      <button ref={orb} type="button" className={styles.orb} aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}>
        <Sparkles size={22} aria-hidden />
        <span>Ask about this company</span>
      </button>
      <section
        id="chat"
        className={styles.panel}
        role="dialog"
        aria-label="Ask about this company"
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}
      >
        <header>
          <h2>Ask about this company</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X size={22} aria-hidden />
          </button>
        </header>
        <div ref={list} className={styles.list}>
          {replies.length === 0 ? (
            <div className={styles.start}>
              <p>Ask in English, தமிழ், हिन्दी or your own language. Every figure is checked against the filings.</p>
              <ul>
                {suggestions.map((question) => (
                  <li key={question}>
                    <button type="button" className="button" onClick={() => ask(question, analysis)}>
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol aria-live="polite">
              {replies.map((reply) => (
                <ReplyCard
                  key={reply.id}
                  reply={reply}
                  analysis={analysis}
                  facts={facts}
                  onFollow={() => {
                    if (window.matchMedia('(max-width: 719px)').matches) setOpen(false)
                  }}
                />
              ))}
            </ol>
          )}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <textarea
            ref={field}
            rows={1}
            maxLength={LIMITS.question}
            value={text}
            placeholder="Type your question"
            aria-label="Your question"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              send()
            }}
          />
          {busy ? (
            <button type="button" aria-label="Stop" onClick={stop}>
              <Square size={17} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button type="submit" aria-label="Send" disabled={!text.trim()}>
              <ArrowUp size={21} aria-hidden />
            </button>
          )}
        </form>
        <p className={styles.notice}>
          {ownFile ? 'Your question and the figures and names in your file are sent to Google’s Gemini, which may use them to improve its products.' : 'Questions go to Google’s Gemini, which may use them to improve its products. Don’t share private details.'}
        </p>
      </section>
    </>
  )
}
