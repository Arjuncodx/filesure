import { useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { StoryEntry } from '../../data/types'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import styles from './YearStory.module.css'

function Entry({ entry }: { entry: StoryEntry }) {
  const events = entry.events.slice(0, THRESHOLDS.eventsPerYear)
  const more = entry.events.length - events.length
  return (
    <li className={styles.entry} data-tone={entry.tone}>
      <p className={styles.year}>{entry.label}</p>
      <div className={styles.body}>
        <h3><Prose>{entry.headline}</Prose></h3>
        {entry.facts.length > 0 && (
          <p>
            <span className={styles.tag}>Fact</span>
            <Prose>{[...entry.facts, entry.why ?? ''].join(' ')}</Prose>
          </p>
        )}
        {entry.possible && (
          <p>
            <span className={styles.tag} data-kind="possible">
              Possible explanation
            </span>
            <Prose>{entry.possible}</Prose>
          </p>
        )}
        {events.length > 0 && (
          <ul className={styles.events} aria-label={`Other filings in ${entry.label}`}>
            {events.map((event, index) => (
              <li key={index}>{event}</li>
            ))}
            {more > 0 && <li>And {more} more filings</li>}
          </ul>
        )}
        <Sources sources={entry.sources} />
      </div>
    </li>
  )
}

export function YearStory({ story }: { story: StoryEntry[] }) {
  const [showAll, setShowAll] = useState(false)
  const hidden = showAll ? 0 : Math.max(0, story.length - THRESHOLDS.storyInitialYears)
  return (
    <section id="story" className={styles.section} aria-labelledby="story-title">
      <h2 id="story-title">Year by year</h2>
      {story.length === 0 && <p>No filing in this file can be placed in a year.</p>}
      {hidden > 0 && (
        <button type="button" className="button" onClick={() => setShowAll(true)}>
          Show {hidden} earlier {hidden === 1 ? 'year' : 'years'}
        </button>
      )}
      <ol className={styles.list}>
        {story.slice(hidden).map((entry) => (
          <Entry key={entry.year} entry={entry} />
        ))}
      </ol>
    </section>
  )
}
