import { ArrowUpFromLine, FileText, Flag, HandCoins, ScrollText, UserRound } from 'lucide-react'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { Analysis } from '../../data/analyze'
import { formatDate, formatShort } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { buildChapters, type Chapter, type Moment, type MomentKind } from '../../narrative/chapters'
import { keptFrom100, shortYear } from '../../narrative/plain'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import { Columns, type ColumnItem } from '../../shared/viz/Columns'
import { ExplainButton } from '../assistant/ExplainButton'
import { useActiveId } from './useActiveId'
import styles from './YearStory.module.css'

const ICONS: Record<MomentKind, typeof Flag> = {
  start: Flag,
  loan: HandCoins,
  shares: ArrowUpFromLine,
  people: UserRound,
  return: ScrollText,
  other: FileText,
}

const idOf = (year: number) => `year-${year}`

function MomentCard({ moment }: { moment: Moment }) {
  const Icon = ICONS[moment.kind]
  return (
    <li data-doubt={moment.dateInDoubt}>
      <Icon size={22} aria-hidden />
      <span>
        <Prose>{moment.text}</Prose>
        <small>
          {moment.filed ? `Filed ${formatDate(moment.filed)}` : 'Date not reported'}
          {moment.dateInDoubt && '. This date looks wrong.'}
        </small>
      </span>
    </li>
  )
}

const columnOf = (record: YearRecord): ColumnItem => ({
  label: shortYear(record.label),
  inr: record.revenue?.inr ?? null,
  profit: record.unitSuspicion ? null : record.profit?.inr,
  doubt: record.unitSuspicion !== null,
})

const ChapterSection = memo(function ChapterSection({ chapter, before, analysis }: { chapter: Chapter; before: YearRecord | null; analysis: Analysis }) {
  const { record, figure, margin } = chapter
  const [allMoments, setAllMoments] = useState(false)
  const moments = allMoments ? chapter.moments : chapter.moments.slice(0, THRESHOLDS.eventsPerYear)
  const more = chapter.moments.length - moments.length
  return (
    <section id={idOf(chapter.year)} className={`card ${styles.chapter}`} data-tone={chapter.tone} aria-labelledby={`${idOf(chapter.year)}-title`}>
      <div className={styles.words}>
        <p className={styles.year}>{chapter.label}</p>
        <h2 id={`${idOf(chapter.year)}-title`}>{chapter.title}</h2>
        {figure ? (
          <div className={styles.figure}>
            <BigMoney inr={figure.inr} className={styles.number} />
            <p>
              {figure.label === 'Loss' ? 'lost' : 'revenue'}
              {record?.unitSuspicion && ', as filed'}
            </p>
          </div>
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
        <div>
          <ExplainButton analysis={analysis} question={`What happened in ${chapter.label}?`} />
          <Sources sources={chapter.sources} label="Show the filing" />
        </div>
      </div>
      {record && (
        <div className={styles.picture}>
          <Columns height="12rem" items={[...(before ? [columnOf(before)] : []), columnOf(record)]} />
        {margin !== null && (
          <p className={styles.kept}>
            <strong>{keptFrom100(Math.abs(margin))}</strong> {margin < 0 ? 'lost for' : 'kept from'} every ₹100 of revenue
          </p>
        )}
        </div>
      )}
      {moments.length > 0 && (
        <ul className={styles.moments} aria-label={`Also in ${chapter.label}`}>
          {moments.map((moment, index) => (
            <MomentCard key={index} moment={moment} />
          ))}
          {more > 0 && (
            <li>
              <button type="button" className="button" onClick={() => setAllMoments(true)}>
                Show {more} more
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  )
})

/** Links to each year. A column beside the story, or a strip above it on small screens. */
function Rail({ chapters }: { chapters: Chapter[] }) {
  const active = useActiveId(chapters.map((chapter) => idOf(chapter.year)).join(' '))
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    // Keeps the current year visible inside the strip, without moving the page.
    const link = list.current?.querySelector<HTMLElement>('[aria-current]')
    if (!link || !list.current) return
    list.current.scrollLeft = link.offsetLeft - list.current.clientWidth / 2 + link.offsetWidth / 2
    list.current.scrollTop = link.offsetTop - list.current.clientHeight / 2
  }, [active])
  return (
    <nav className={styles.rail} aria-label="Years">
      <ol ref={list}>
        {chapters.map((chapter) => (
          <li key={chapter.year}>
            <a href={`#${idOf(chapter.year)}`} data-tone={chapter.tone} aria-current={active === idOf(chapter.year) ? 'true' : undefined}>
              {chapter.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function YearStory({ analysis }: { analysis: Analysis }) {
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const [showAll, setShowAll] = useState(false)
  const hidden = showAll ? 0 : Math.max(0, chapters.length - THRESHOLDS.storyInitialYears)
  const shown = chapters.slice(hidden)
  const { years } = analysis.company
  const reliable = years.filter((item) => item.revenue && !item.unitSuspicion)
  const [first, last] = [reliable[0]?.revenue, reliable.at(-1)?.revenue]

  return (
    <>
      <h1 className="title">{first && last && first !== last ? `Revenue went from ${formatShort(first.inr)} to ${formatShort(last.inr)}` : 'What happened each year'}</h1>
      {chapters.length === 0 ? (
        <p className="lead">No filing in this file can be placed in a year.</p>
      ) : (
        <ul className={styles.legend} aria-hidden>
          <li data-key="sales">Revenue</li>
          <li data-key="profit">Part kept as profit</li>
          <li data-key="loss">Loss</li>
        </ul>
      )}
      {hidden > 0 && (
        <button type="button" className="button" onClick={() => setShowAll(true)}>
          Show {hidden} earlier {hidden === 1 ? 'year' : 'years'}
        </button>
      )}
      <div className={styles.layout}>
        {shown.length > 1 && <Rail chapters={shown} />}
        <div className={styles.chapters}>
          {shown.map((chapter) => (
            <ChapterSection
              key={chapter.year}
              chapter={chapter}
              analysis={analysis}
              before={reliable.filter((item) => item.year < chapter.year).at(-1) ?? null}
            />
          ))}
        </div>
      </div>
    </>
  )
}
