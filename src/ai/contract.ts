/**
 * What the browser and the server function send each other, and the checks on both directions.
 * Has no imports, so the same file runs in the browser, in tests and in the serverless function.
 */

export const LIMITS = { question: 400, facts: 220, factText: 700, history: 4, historyText: 600, bodyBytes: 80_000 } as const

export type ViewKind = 'none' | 'cards' | 'trend' | 'compare'

export interface FactText {
  id: string
  text: string
}
export interface AskRequest {
  kind: 'ask' | 'insights'
  question: string
  history: { role: 'visitor' | 'assistant'; text: string }[]
  facts: FactText[]
}
export interface Answer {
  text: string
  factIds: string[]
  view: ViewKind
  /** Financial years to draw, such as "2024-25". */
  years: string[]
}
export interface Insight {
  title: string
  text: string
  factIds: string[]
}
export type FailReason = 'no-key' | 'limit' | 'rejected' | 'failed'
/** One line of the reply stream. */
export type StreamEvent =
  | { type: 'stage'; stage: 'thinking' | 'checking' }
  | { type: 'answer'; answer: Answer }
  | { type: 'insights'; insights: Insight[] }
  | { type: 'error'; reason: FailReason }

type Json = Record<string, unknown>
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown, longest: number): value is string => typeof value === 'string' && value.length <= longest
const textList = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [])

export function readRequest(value: unknown): AskRequest | null {
  if (!isObject(value) || (value.kind !== 'ask' && value.kind !== 'insights')) return null
  const { kind, question, history, facts } = value
  if (!isText(question, LIMITS.question) || (kind === 'ask' && !question.trim())) return null
  if (!Array.isArray(facts) || facts.length === 0 || facts.length > LIMITS.facts) return null
  if (!Array.isArray(history) || history.length > LIMITS.history) return null
  const cleanFacts = facts.flatMap((fact) => (isObject(fact) && isText(fact.id, 60) && isText(fact.text, LIMITS.factText) ? [{ id: fact.id, text: fact.text }] : []))
  const cleanHistory = history.flatMap((turn): AskRequest['history'] =>
    isObject(turn) && isText(turn.text, LIMITS.historyText) && (turn.role === 'visitor' || turn.role === 'assistant') ? [{ role: turn.role, text: turn.text }] : [],
  )
  if (cleanFacts.length !== facts.length || cleanHistory.length !== history.length) return null
  return { kind, question, history: cleanHistory, facts: cleanFacts }
}

/* ---- Checking figures ---- */

const UNITS: [RegExp, string][] = [
  [/^\s*(?:crores?|cr\b|கோடி|करोड़|करोड)/i, 'crore'],
  [/^\s*(?:lakhs?|lacs?|லட்ச|இலட்ச|लाख)/i, 'lakh'],
  [/^\s*(?:%|per\s?cent|சதவீத|சதவிகித|விழுக்காடு|प्रतिशत|फीसदी)/i, '%'],
  [/^\s*(?:thousand|million|billion|ஆயிர|हज़ार|हजार)/i, 'other'],
  [/^\s*(?:times|மடங்கு|गुना)/i, 'times'],
]
const ZEROS = [0x0966, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x09e6, 0x0ae6]

/** Turns Tamil, Hindi and other Indian digits into 0-9. */
const plainDigits = (text: string): string =>
  text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) ?? 0
    const zero = ZEROS.find((start) => code >= start && code <= start + 9)
    return zero === undefined ? digit : String(code - zero)
  })

/** Every figure in a text with its unit: "₹11.25 crore in 2024-25" gives "11.25 crore" and "2024-25". */
export function figuresIn(text: string): string[] {
  const clean = plainDigits(text).replace(/[–—‑]/g, '-')
  return [...clean.matchAll(/(?<!\d)(\d{4}-\d{2})(?!\d)|\d[\d,]*(?:\.\d+)?/g)].map((match) => {
    if (match[1]) return match[1]
    const value = String(Number(match[0].replace(/,/g, '')))
    const after = clean.slice(match.index + match[0].length)
    const unit = UNITS.find(([pattern]) => pattern.test(after))?.[1]
    return unit ? `${value} ${unit}` : value
  })
}

/** Figures in the text that none of the facts contain. An empty list means every figure is ours. */
export function unknownFigures(text: string, facts: FactText[]): string[] {
  const known = new Set(facts.flatMap((fact) => figuresIn(fact.text)))
  for (const figure of [...known]) if (/^\d{4}-\d{2}$/.test(figure)) known.add(figure.slice(0, 4))
  return figuresIn(text).filter((figure) => !known.has(figure))
}

type Checked<Value> = { ok: true; value: Value } | { ok: false; why: string }

function checkText(text: string, factIds: string[], facts: FactText[]): string | null {
  const cited = facts.filter((fact) => factIds.includes(fact.id))
  if (cited.length !== new Set(factIds).size) return 'It names a fact id that was not supplied.'
  const years = facts.map((fact) => ({ id: '', text: (fact.text.match(/\d{4}-\d{2}/g) ?? []).join(' ') }))
  const unknown = unknownFigures(text, [...cited, ...years])
  return unknown.length > 0 ? `These figures are not in the facts it lists: ${unknown.join(', ')}.` : null
}

export function checkAnswer(value: unknown, facts: FactText[]): Checked<Answer> {
  if (!isObject(value) || !isText(value.answer, 1200) || !value.answer.trim()) return { ok: false, why: 'The answer is empty or too long.' }
  const factIds = [...new Set(textList(value.fact_ids))]
  const problem = checkText(value.answer, factIds, facts)
  if (problem) return { ok: false, why: problem }
  const view = (['cards', 'trend', 'compare'] as const).find((kind) => kind === value.view) ?? 'none'
  const known = new Set(facts.flatMap((fact) => fact.text.match(/\d{4}-\d{2}/g) ?? []))
  const years = [...new Set(textList(value.years))].filter((year) => known.has(year))
  return { ok: true, value: { text: value.answer.trim(), factIds, view, years } }
}

export function checkInsights(value: unknown, facts: FactText[]): Checked<Insight[]> {
  const items = isObject(value) && Array.isArray(value.insights) ? value.insights : []
  if (items.length !== 3) return { ok: false, why: 'There must be exactly 3 insights.' }
  const insights: Insight[] = []
  for (const item of items) {
    if (!isObject(item) || !isText(item.title, 120) || !isText(item.text, 400) || !item.title.trim() || !item.text.trim()) return { ok: false, why: 'An insight is empty or too long.' }
    const factIds = [...new Set(textList(item.fact_ids))]
    const problem = checkText(`${item.title} ${item.text}`, factIds, facts)
    if (problem) return { ok: false, why: problem }
    if (factIds.length === 0) return { ok: false, why: 'Every insight must list at least one fact id.' }
    insights.push({ title: item.title.trim(), text: item.text.trim(), factIds })
  }
  return { ok: true, value: insights }
}
