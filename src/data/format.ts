/** Indian number, date and year formatting. */

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const short = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const MINUS = '\u2212'

const sign = (value: number): string => (value < 0 ? MINUS : '')

/** 112460000 -> ₹11,24,60,000 */
export const formatExact = (inr: number): string => `${sign(inr)}₹${grouped.format(Math.abs(inr))}`

/** 112460000 -> ₹11.25 crore */
export function formatMoney(inr: number): string {
  const size = Math.abs(inr)
  // Compare the rounded lakh figure so 99.999 lakh reads as 1 crore, not "100 lakh".
  if (Math.round(size / 1e3) / 100 >= 100) return `${sign(inr)}₹${short.format(size / 1e7)} crore`
  if (size >= 1e5) return `${sign(inr)}₹${short.format(size / 1e5)} lakh`
  return formatExact(inr)
}

/** Money in words for sentences becomes the short form for tables and cards: "₹11.25 crore" -> "₹11.25 Cr". */
export const shortUnits = (text: string): string => text.replace(/ crore\b/g, '\u00a0Cr').replace(/ lakh\b/g, '\u00a0L')

/** 112460000 -> ₹11.25 Cr */
export const formatShort = (inr: number): string => shortUnits(formatMoney(inr))

/** 0.763 -> 76%, 0.0765 -> 7.7% */
export function formatPercent(ratio: number): string {
  const percent = Math.abs(ratio * 100)
  const digits = percent < 10 ? 1 : 0
  return `${sign(ratio)}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(percent)}%`
}

export const formatMargin = (ratio: number): string => `${sign(ratio)}${Math.abs(ratio * 100).toFixed(1)}%`

export const formatPoints = (points: number): string =>
  `${Math.abs(points).toFixed(1)} percentage ${Math.abs(points).toFixed(1) === '1.0' ? 'point' : 'points'}`

export const formatYear = (year: number): string => `FY${year}-${String((year + 1) % 100).padStart(2, '0')}`

/** 2024 -> FY25 */
export const formatFy = (year: number): string => `FY${String((year + 1) % 100).padStart(2, '0')}`

/** 2024 -> FY 2024–25 */
export const formatFyLong = (year: number): string => `FY ${year}–${String((year + 1) % 100).padStart(2, '0')}`

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  )

/** 1234567.891 -> 12,34,567.89 */
export const formatCompact = (value: number): string => short.format(value)

export const formatCount = (value: number): string => grouped.format(value)

export const joinWords = (items: string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}`

/** "Tarangini Packaging Private Limited" -> "Tarangini Packaging" */
export const shortCompanyName = (name: string): string =>
  name.replace(/\s+(private limited|pvt\.? ltd\.?|limited|ltd\.?|llp)$/i, '') || name
