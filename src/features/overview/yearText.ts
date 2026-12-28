import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'

/** The sales figure as shown on a chart: never blank, never zero for a missing year. */
export const salesText = (point: TrendPoint): string =>
  point.missing ? 'No accounts' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue).replace(' crore', ' cr')

export const spokenText = (point: TrendPoint): string => {
  if (point.missing) return `${point.label}: no accounts in this data. Read the story`
  const sales = point.revenue === null ? 'not reported' : formatMoney(point.revenue)
  const profit =
    point.profit === null ? 'profit not reported' : `${point.profit < 0 ? 'loss' : 'profit'} ${formatMoney(Math.abs(point.profit))}`
  return `${point.label}: sales ${sales}, ${profit}${point.ifLikelyUnit ? ', unit in doubt' : ''}. Read the story`
}

export type YearKind = 'missing' | 'doubt' | 'loss' | 'plain'

export const kindOf = (point: TrendPoint): YearKind =>
  point.missing ? 'missing' : point.ifLikelyUnit ? 'doubt' : (point.profit ?? 0) < 0 ? 'loss' : 'plain'
