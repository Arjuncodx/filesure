/** Shared types. All of them are JSON-serialisable. */

export type JsonObject = Record<string, unknown>

/** Stage 1 -> 2: a filing whose shape has been checked but whose values are untouched. */
export interface ValidFiling {
  /** Where it sits in the source file, e.g. `filings[6]`. */
  path: string
  id: string | null
  form: string
  raw: JsonObject
}

export interface ShapeProblem {
  path: string
  field: string
  message: string
}

export interface ValidDocument {
  company: string | null
  note: string | null
  filings: ValidFiling[]
  problems: ShapeProblem[]
}

export type ParseResult =
  | { ok: true; document: ValidDocument }
  | { ok: false; title: string; detail: string }

export interface SourceRef {
  filingId: string | null
  path: string
  field: string
  /** The value exactly as filed. */
  original: string
  unit: string | null
}

/** A rupee amount that remembers where it came from. */
export interface Money {
  inr: number
  source: SourceRef
}

export type DateFormat = 'iso' | 'day-first' | 'invalid' | 'missing'

export interface FilingDate {
  /** ISO date, or null when it could not be read. */
  iso: string | null
  original: string | null
  format: DateFormat
}

export type UnitName = 'rupees' | 'lakhs' | 'crores'

export interface Filing {
  path: string
  id: string | null
  form: string
  filed: FilingDate
  /** First calendar year of the financial year: 2023 means FY2023-24. */
  year: number | null
  yearOriginal: string | null
  unit: UnitName | null
  unitOriginal: string | null
  revenue: Money | null
  profit: Money | null
  revised: boolean
  raw: JsonObject
}

export interface FieldProblem {
  filing: Filing
  kind: 'missing-field' | 'invalid-number' | 'invalid-date' | 'invalid-year' | 'invalid-unit'
  field: string
  message: string
}

export interface DuplicateGroup {
  id: string
  kept: Filing
  dropped: Filing[]
  /** True when copies share an id but their figures disagree. */
  conflicting: boolean
}

export interface UnitSuspicion {
  filedUnit: UnitName
  likelyUnit: UnitName
  /** How many times smaller or larger than nearby years. */
  timesOff: number
  revenueIfLikely: number
  profitIfLikely: number | null
}

export interface YearRecord {
  year: number
  label: string
  status: 'reported' | 'missing'
  filing: Filing | null
  /** Earlier versions replaced by the filing in use. */
  superseded: Filing[]
  revenue: Money | null
  profit: Money | null
  unitSuspicion: UnitSuspicion | null
  /** Set when the company did not exist for the whole year. */
  startedOn: string | null
}

export interface CompanyEvent {
  filing: Filing
  /** Financial year the event is shown in. */
  year: number
  text: string
}

export interface NormalizedCompany {
  name: string | null
  note: string | null
  years: YearRecord[]
  filings: Filing[]
  events: CompanyEvent[]
  duplicates: DuplicateGroup[]
  fieldProblems: FieldProblem[]
  shapeProblems: ShapeProblem[]
}

export type Direction = 'up' | 'down' | 'flat'

/** Result of comparing two values. The kind decides what may be shown. */
export type Change =
  | { kind: 'none'; reason: string }
  | { kind: 'withheld'; reason: string }
  | { kind: 'absolute'; amount: number; direction: Direction; reason: string }
  | { kind: 'described'; amount: number; direction: Direction; text: string }
  | { kind: 'percent'; amount: number; ratio: number; direction: Direction }

export interface Comparison {
  from: string | null
  to: string
  consecutive: boolean
  change: Change
  warnings: string[]
}

export interface MarginComparison {
  from: string | null
  to: string
  consecutive: boolean
  /** Percentage points, or null when either margin is unavailable. */
  points: number | null
  reason: string | null
}

export type Severity = 'high' | 'medium' | 'low'

export type CheckId =
  | 'missing-years'
  | 'units'
  | 'duplicates'
  | 'revisions'
  | 'missing-fields'
  | 'invalid-numbers'
  | 'dates'
  | 'totals'
  | 'unusual-changes'
  | 'short-periods'
  | 'annual-returns'

export interface QualityIssue {
  id: string
  check: CheckId
  severity: Severity
  years: string[]
  field: string
  title: string
  /** What the filings say. */
  explanation: string
  /** What this page did about it. */
  handled: string
  /** What the reader can do. */
  action: string
  /** A reading the data suggests but does not prove. */
  possible: string | null
  sources: SourceRef[]
}

export interface QualityCheck {
  id: CheckId
  title: string
  status: 'passed' | 'found' | 'not-possible'
  detail: string
  issues: QualityIssue[]
}

export interface StoryEntry {
  year: number
  label: string
  tone: 'good' | 'bad' | 'neutral' | 'warning'
  headline: string
  facts: string[]
  why: string | null
  possible: string | null
  events: string[]
  sources: SourceRef[]
}
