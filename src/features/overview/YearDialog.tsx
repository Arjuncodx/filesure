import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { formatDate, formatShort } from '../../data/format'
import type { Chapter } from '../../narrative/chapters'
import { keptFrom100 } from '../../narrative/plain'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import styles from './YearDialog.module.css'

interface Props {
  chapters: Chapter[]
  year: number
  /** Where the chosen year sits on screen, or null while closed. The story grows out of it. */
  from: DOMRect | null
  onChange: (year: number) => void
  onClose: () => void
}

function Bar({ name, inr, tallest, tone }: { name: string; inr: number | null; tallest: number; tone: 'sales' | 'profit' | 'loss' | 'doubt' }) {
  return (
    <div className={styles.bar}>
      <dt>{name}</dt>
      <dd>
        <span className={styles.track}>
          <span data-tone={tone} style={{ '--share': Math.abs(inr ?? 0) / tallest } as CSSProperties} />
        </span>
        <strong>{inr === null ? 'Not reported' : formatShort(Math.abs(inr))}</strong>
      </dd>
    </div>
  )
}

/** Stays mounted while closed, so the first tap has nothing to build. */
export function YearDialog({ chapters, year, from, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const index = chapters.findIndex((chapter) => chapter.year === year)
  const chapter = chapters[index]
  const [previous, next] = [chapters[index - 1], chapters[index + 1]]
  const tallest = Math.max(1, ...chapters.map((item) => item.record?.revenue?.inr ?? 0))

  useEffect(() => {
    const element = dialog.current
    if (!element || !from) return
    element.showModal()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The popup is always centred, so its start point is known without measuring the page mid-click.
    const x = from.left + from.width / 2 - window.innerWidth / 2
    const y = from.top + from.height / 2 - window.innerHeight / 2
    element.animate(
      [
        { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.25)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    )
  }, [from])

  if (!chapter) return null
  const { record, figure } = chapter
  const profit = record?.profit?.inr ?? null
  const move = (to: Chapter | undefined) => to && onChange(to.year)

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="chapter-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(previous)
        if (event.key === 'ArrowRight') move(next)
      }}
    >
      <div className={styles.content}>
        <div className={styles.top}>
          <p>{chapter.label}</p>
          <button type="button" aria-label="Year before" disabled={!previous} onClick={() => move(previous)}>
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" aria-label="Year after" disabled={!next} onClick={() => move(next)}>
            <ChevronRight aria-hidden />
          </button>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X aria-hidden />
          </button>
        </div>
        <div key={year} className={styles.words} aria-live="polite">
          <h2 id="chapter-title">{chapter.title}</h2>
          {figure ? (
            <p className={styles.figure} data-loss={figure.label === 'Loss'}>
              <span>
                {figure.label}
                {record?.unitSuspicion ? ', as filed' : ''}
              </span>
              <BigMoney inr={figure.inr} />
            </p>
          ) : (
            <p className={styles.none}>Not reported</p>
          )}
          {chapter.sentences.map((sentence) => (
            <p key={sentence}>
              <Prose>{sentence}</Prose>
            </p>
          ))}
          {chapter.possible && (
            <p className="possible">
              <strong>Possible explanation:</strong> <Prose>{chapter.possible}</Prose>
            </p>
          )}
        </div>
        {record?.status === 'reported' && (
          <dl className={styles.bars}>
            <Bar name="Revenue" inr={record.revenue?.inr ?? null} tallest={tallest} tone={record.unitSuspicion ? 'doubt' : 'sales'} />
            <Bar
              name={(profit ?? 0) < 0 ? 'Loss' : 'Profit'}
              inr={profit}
              tallest={tallest}
              tone={record.unitSuspicion ? 'doubt' : (profit ?? 0) < 0 ? 'loss' : 'profit'}
            />
            {chapter.margin !== null && (
              <div className={styles.margin}>
                <dt>{chapter.margin < 0 ? 'Lost for every ₹100 of revenue' : 'Kept from every ₹100 of revenue'}</dt>
                <dd>{keptFrom100(Math.abs(chapter.margin))}</dd>
              </div>
            )}
          </dl>
        )}
        {chapter.moments.length > 0 && (
          <ul className={styles.moments} aria-label="Also filed">
            {chapter.moments.slice(0, 4).map((moment, order) => (
              <li key={order} data-doubt={moment.dateInDoubt}>
                <span>
                  <Prose>{moment.text}</Prose>
                </span>
                <small>
                  {moment.filed ? `Filed ${formatDate(moment.filed)}` : 'Filing date not reported'}
                  {moment.dateInDoubt ? '. This date looks wrong.' : ''}
                </small>
              </li>
            ))}
          </ul>
        )}
        <Sources sources={chapter.sources} />
      </div>
    </dialog>
  )
}
