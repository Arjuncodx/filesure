/** Every tunable rule in one place. Nothing else in the app hardcodes a limit. */
export const THRESHOLDS = {
  /** A year-over-year change above this share is reported as unusual. */
  unusualChange: 0.5,

  /** Unit check: how many reported years on each side to compare a year with. */
  unitNeighbours: 3,
  /** Unit check: at least this many other years are needed to judge scale. */
  unitMinReferences: 2,
  /** Unit check: suspicious when at least this many times off from its neighbours... */
  unitScaleGap: 20,
  /** ...and another unit would bring it within this many times. */
  unitPlausibleGap: 5,

  /** Accounts filed this many days beyond the company's own usual gap are mentioned. */
  filingDelayDays: 60,
  /** Years needed before "usual gap" means anything. */
  filingDelayMinYears: 3,
  /** A filing number this many days out of date order is mentioned as a clue. */
  sequenceGapDays: 180,

  /** Years outside this range are treated as typing errors. */
  minYear: 1900,
  maxYear: 2100,
  /** Largest file the page will open, in bytes. */
  maxFileBytes: 5_000_000,

  /** Display limits for very long files. */
  longestNameInSentence: 60,
  storyInitialYears: 15,
  issuesInitial: 8,
  eventsPerYear: 6,
  chartZoomFrom: 16,
} as const
