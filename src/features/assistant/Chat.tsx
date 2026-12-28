import { ArrowUp, Download, Maximize2, Minimize2, Paperclip, Pin, PinOff, RotateCcw, Square, X } from 'lucide-react'
import { Link } from 'react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LIMITS, type FailReason } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { formatFy, formatFyLong, shortCompanyName } from '../../data/format'
import { buildFacts, type Fact } from '../../narrative/facts'
import { shortYear } from '../../narrative/plain'
import { FilePicker } from '../../app/OpenFile'
import { LogoMark } from '../../shared/brand/Logo'
import { AnswerView, citedBy } from './AnswerView'
import { briefOf, download } from './brief'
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

/** The page that shows more about an answer. */
function pageFor(cited: Fact[], view: string): [string, string] | null {
  const ids = cited.map((fact) => fact.id).join(' ')
  if (view === 'compare' || view === 'trend' || /\b(sales|profit|kept|costs)-/.test(ids)) return ['/revenue', 'Open Revenue & Profit']
  if (cited.some((fact) => /loan|shares/i.test(fact.text))) return ['/balance-sheet', 'Open Balance Sheet']
  if (/problem-|missing-/.test(ids)) return ['/quality', 'Open Data Quality']
  return cited.length > 0 ? ['/performance', 'Open Financial Performance'] : null
}

function ReplyCard({ reply, analysis, facts, onFollow }: { reply: Reply; analysis: Analysis; facts: Fact[]; onFollow: () => void }) {
  const { ask, pins, togglePin } = useAssistant()
  const pinned = pins.some((pin) => pin.id === reply.id)
  const waiting = reply.status === 'thinking' || reply.status === 'checking'
  const page = reply.answer && pageFor(citedBy(reply.answer, facts, analysis), reply.answer.view)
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
              {reply.fallback ? WHY[reply.fallback] : 'AI explanation'}
            </p>
            <AnswerView answer={reply.answer} analysis={analysis} facts={facts} onFollow={onFollow} />
          </>
        )}
        {!waiting && (
          <div className={styles.actions}>
            {page && (
              <Link to={page[0]} onClick={onFollow}>
                {page[1]}
              </Link>
            )}
            {reply.answer && (
              <>
                <button type="button" onClick={() => download('filesure-brief.md', briefOf(reply, analysis, facts))}>
                  <Download size={14} aria-hidden />
                  Export brief
                </button>
                <button type="button" aria-pressed={pinned} onClick={() => togglePin(reply)}>
                  {pinned ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />}
                  {pinned ? 'Remove from Overview' : 'Add to Overview'}
                </button>
              </>
            )}
            {(reply.status === 'stopped' || reply.fallback) && (
              <button type="button" onClick={() => ask(reply.question, analysis)}>
                <RotateCcw size={14} aria-hidden />
                Try again
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** The analyst drawer. Loaded the first time it is opened. */
export default function Chat({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const { open, replies, setOpen, ask, stop } = useAssistant()
  const [text, setText] = useState('')
  const [wide, setWide] = useState(false)
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const suggestions = useMemo(() => suggestionsFor(analysis), [analysis])
  const field = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const last = replies.at(-1)
  const busy = last?.status === 'thinking' || last?.status === 'checking'
  const { years, name, filings } = analysis.company
  const [firstYear, lastYear] = [years[0], years.at(-1)]

  useEffect(() => {
    if (open) field.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>('ol > li:last-child')
    if (list.current && item) list.current.scrollTop = item.offsetTop - 12
  }, [last?.id, last?.status])

  const close = () => setOpen(false)
  const send = () => {
    if (!text.trim() || busy) return
    ask(text, analysis)
    setText('')
  }

  return (
    <section
      id="chat"
      className={styles.panel}
      data-wide={wide}
      role="dialog"
      aria-label="FileSure Analyst"
      hidden={!open}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
      }}
    >
      <header>
        <LogoMark size={30} />
        <div>
          <h2>FileSure Analyst</h2>
          <p>MCA filing intelligence{lastYear && ` · ${formatFyLong(lastYear.year)}`}</p>
        </div>
        <button type="button" className={styles.widen} aria-label={wide ? 'Make narrower' : 'Make wider'} onClick={() => setWide(!wide)}>
          {wide ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
        </button>
        <button type="button" aria-label="Close" onClick={close}>
          <X size={19} aria-hidden />
        </button>
      </header>
      <p className={styles.scope}>
        Scope: {name ? shortCompanyName(name) : 'this company'}
        {firstYear && lastYear && ` · ${formatFy(firstYear.year)}–${formatFy(lastYear.year)}`} · {filings.length} {filings.length === 1 ? 'filing' : 'filings'}
      </p>
      <div ref={list} className={styles.list}>
        {replies.length === 0 ? (
          <div className={styles.start}>
            <h3>What would you like to know?</h3>
            <p>Ask in English, தமிழ், हिन्दी or your own language. Every figure is checked against the filings.</p>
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
                  if (window.matchMedia('(max-width: 999px)').matches) setOpen(false)
                }}
              />
            ))}
          </ol>
        )}
      </div>
      <ul className={styles.prompts} aria-label="Suggested questions" data-start={replies.length === 0}>
        {suggestions.map((question) => (
          <li key={question}>
            <button type="button" disabled={busy} onClick={() => ask(question, analysis)}>
              {question}
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <FilePicker>
          {(choose) => (
            <button type="button" className={styles.attach} aria-label="Open another filings file (JSON)" title="Open another filings file (JSON)" onClick={choose}>
              <Paperclip size={18} aria-hidden />
            </button>
          )}
        </FilePicker>
        <textarea
          ref={field}
          rows={1}
          maxLength={LIMITS.question}
          value={text}
          placeholder="Ask about these filings"
          aria-label="Your question"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            send()
          }}
        />
        {busy ? (
          <button type="button" className={styles.send} aria-label="Stop" onClick={stop}>
            <Square size={15} fill="currentColor" aria-hidden />
          </button>
        ) : (
          <button type="submit" className={styles.send} aria-label="Send" disabled={!text.trim()}>
            <ArrowUp size={19} aria-hidden />
          </button>
        )}
      </form>
      <p className={styles.notice}>
        {ownFile ? 'Your question and the figures and names in your file are sent to Google’s Gemini, which may use them to improve its products.' : 'Questions go to Google’s Gemini, which may use them to improve its products. Don’t share private details.'}
      </p>
    </section>
  )
}
