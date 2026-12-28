import { THRESHOLDS } from '../config/thresholds'
import type { FilingDate, UnitName } from './types'

/** Readers for single values: units, dates and financial years. */

export const RUPEES_PER: Record<UnitName, number> = { rupees: 1, lakhs: 1e5, crores: 1e7 }

const UNIT_NAMES: Record<string, UnitName> = {
  rupee: 'rupees',
  rupees: 'rupees',
  inr: 'rupees',
  lakh: 'lakhs',
  lakhs: 'lakhs',
  crore: 'crores',
  crores: 'crores',
}

export function readUnit(value: unknown): UnitName | null {
  return typeof value === 'string' ? (UNIT_NAMES[value.trim().toLowerCase()] ?? null) : null
}

/** Rounded to the rupee, which also removes floating point dust (96.4 x 1,00,000). */
export const toRupees = (value: number, unit: UnitName): number => Math.round(value * RUPEES_PER[unit])

function toIso(year: number, month: number, day: number): string | null {
  if (year < THRESHOLDS.minYear || year > THRESHOLDS.maxYear) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return real ? date.toISOString().slice(0, 10) : null
}

/** Reads ISO dates and Indian day-first dates (29/10/2019). Anything else is invalid. */
export function readDate(value: unknown): FilingDate {
  if (value === undefined || value === null || value === '') return { iso: null, original: null, format: 'missing' }
  const original = String(value)
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(original.trim())
  if (iso) {
    const read = toIso(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    return { iso: read, original, format: read ? 'iso' : 'invalid' }
  }
  const dayFirst = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(original.trim())
  if (dayFirst) {
    const read = toIso(Number(dayFirst[3]), Number(dayFirst[2]), Number(dayFirst[1]))
    return { iso: read, original, format: read ? 'day-first' : 'invalid' }
  }
  return { iso: null, original, format: 'invalid' }
}

/** `2023-24` -> 2023. The two halves must be consecutive years. */
export function readFinancialYear(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const match = /^(?:FY\s*)?(\d{4})-(\d{2}|\d{4})$/i.exec(value.trim())
  if (!match) return null
  const start = Number(match[1])
  const end = match[2] ?? ''
  const expected = String(start + 1)
  if (start < THRESHOLDS.minYear || start > THRESHOLDS.maxYear) return null
  return end === (end.length === 2 ? expected.slice(2) : expected) ? start : null
}

/** The Indian financial year (April to March) that a date falls in. */
export function financialYearOf(iso: string): number {
  const year = Number(iso.slice(0, 4))
  return Number(iso.slice(5, 7)) >= 4 ? year : year - 1
}

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
