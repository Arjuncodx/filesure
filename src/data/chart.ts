import { marginOf } from './derive'
import type { YearRecord } from './types'

export interface TrendPoint {
  year: number
  label: string
  revenue: number | null
  profit: number | null
  margin: number | null
  missing: boolean
  /** Revenue and profit under the more likely unit. Shown only on request, never by default. */
  ifLikelyUnit: { unit: string; revenue: number; profit: number | null } | null
}

export const buildTrend = (years: YearRecord[]): TrendPoint[] =>
  years.map((record) => ({
    year: record.year,
    label: record.label,
    revenue: record.revenue?.inr ?? null,
    profit: record.profit?.inr ?? null,
    margin: marginOf(record),
    missing: record.status === 'missing',
    ifLikelyUnit: record.unitSuspicion
      ? {
          unit: record.unitSuspicion.likelyUnit,
          revenue: record.unitSuspicion.revenueIfLikely,
          profit: record.unitSuspicion.profitIfLikely,
        }
      : null,
  }))
