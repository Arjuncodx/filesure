import { THRESHOLDS } from '../config/thresholds'
import type { JsonObject, ParseResult, ShapeProblem, ValidFiling } from './types'

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null

const fail = (title: string, detail: string): ParseResult => ({ ok: false, title, detail })

/**
 * Raw text -> validated document. Checks shape only: values are never changed,
 * and one bad filing never prevents the rest from being read.
 */
export function parseFilings(source: string): ParseResult {
  if (source.trim() === '') {
    return fail('This file is empty', 'Choose a filings file that contains a company name and a list of filings.')
  }
  if (source.length > THRESHOLDS.maxFileBytes) {
    return fail('This file is too large to open here', 'The limit is 5 MB. Split the file or remove records you do not need.')
  }

  let data: unknown
  try {
    data = JSON.parse(source.replace(/^\uFEFF/, ''))
  } catch {
    return fail(
      'This file isn’t valid JSON',
      'It may be cut off or be a different type of file. Download the filings again and reopen them.',
    )
  }

  if (!isObject(data)) {
    return fail('This file isn’t laid out as expected', 'It should hold one company with a “filings” list.')
  }
  if (!Array.isArray(data.filings)) {
    return fail('There is no filings list in this file', 'It should have a “filings” list next to the company name.')
  }
  if (data.filings.length === 0) {
    return fail('There are no filings yet', 'The file opened correctly, but its filings list is empty.')
  }

  const filings: ValidFiling[] = []
  const problems: ShapeProblem[] = []
  data.filings.forEach((item: unknown, index) => {
    const path = `filings[${index}]`
    if (!isObject(item)) {
      problems.push({ path, field: 'record', message: 'This entry is not a filing record, so it was skipped.' })
      return
    }
    const form = text(item.form)
    if (form === null) {
      problems.push({ path, field: 'form', message: 'This record does not say which form it is.' })
    }
    const id = typeof item.id === 'number' ? String(item.id) : text(item.id)
    if (id === null) problems.push({ path, field: 'id', message: 'This record has no filing number.' })
    filings.push({ path, id, form: form ?? 'Unnamed form', raw: item })
  })

  const company = text(data.company)
  if (company === null) {
    problems.push({ path: 'company', field: 'company', message: 'The company name is not reported.' })
  }
  return { ok: true, document: { company, note: text(data.note), filings, problems } }
}
