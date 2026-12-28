import { formatCompact } from '../../data/format'

/** One unit for a whole chart, so its bars and labels can be compared at a glance. */
export interface Unit {
  name: string
  size: number
}

const UNITS: Unit[] = [
  { name: '₹ Cr', size: 1e7 },
  { name: '₹ L', size: 1e5 },
  { name: '₹', size: 1 },
]

export const unitFor = (values: number[]): Unit => {
  const largest = Math.max(0, ...values.map(Math.abs))
  return UNITS.find((unit) => largest >= unit.size * 2) ?? { name: '₹', size: 1 }
}

/** An amount in the chart's unit. One too small to show is never printed as zero. */
export const inUnit = (inr: number, unit: Unit): string => {
  const value = Math.abs(inr) / unit.size
  const text = inr !== 0 && value < 0.005 ? '<0.01' : formatCompact(value)
  return inr < 0 ? `−${text}` : text
}

/** The smallest round step that covers the range in at most `most` steps. */
export function roundStep(range: number, most: number): number {
  if (range <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(range / most))
  return [1, 2, 2.5, 3, 5, 10].map((factor) => factor * power).find((step) => range / step <= most) ?? range
}

/** Round gridline values that cover every amount and always include zero. */
export function ticksFor(values: number[], most = 5): number[] {
  const [low, high] = [Math.min(0, ...values), Math.max(0, ...values)]
  const step = roundStep(high - low, most - 1)
  const [first, last] = [Math.floor(low / step + 1e-9), Math.ceil(high / step - 1e-9)]
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)))
}
