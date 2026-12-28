import { buildTrend, type TrendPoint } from './chart'
import { normalize } from './normalize'
import { parseFilings } from './parse'
import { rankIssues, runQualityChecks } from './quality'
import { buildStory } from './story'
import type { NormalizedCompany, QualityCheck, QualityIssue, StoryEntry } from './types'

export interface Analysis {
  company: NormalizedCompany
  trend: TrendPoint[]
  story: StoryEntry[]
  checks: QualityCheck[]
  issues: QualityIssue[]
  latestYear: number | null
}

export type AnalysisResult = { ok: true; analysis: Analysis } | { ok: false; title: string; detail: string }

/** The whole pipeline: raw text -> validated -> normalized -> derived. The only entry point the UI needs. */
export function analyze(source: string): AnalysisResult {
  const parsed = parseFilings(source)
  if (!parsed.ok) return parsed
  const company = normalize(parsed.document)
  const checks = runQualityChecks(company)
  return {
    ok: true,
    analysis: {
      company,
      trend: buildTrend(company.years),
      story: buildStory(company),
      checks,
      issues: rankIssues(checks),
      latestYear: company.years.at(-1)?.year ?? null,
    },
  }
}
