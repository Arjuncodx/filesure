import { ArrowLeftRight, ChartColumn, Database, Files, Landmark, LayoutGrid, Lightbulb, TrendingUp, type LucideIcon } from 'lucide-react'

export interface PageLink {
  to: string
  label: string
  Icon: LucideIcon
}

export const PAGES: PageLink[] = [
  { to: '/', label: 'Overview', Icon: LayoutGrid },
  { to: '/performance', label: 'Financial Performance', Icon: ChartColumn },
  { to: '/revenue', label: 'Revenue & Profit', Icon: TrendingUp },
  { to: '/balance-sheet', label: 'Balance Sheet', Icon: Landmark },
  { to: '/cash-flow', label: 'Cash Flow', Icon: ArrowLeftRight },
  { to: '/filings', label: 'Filing History', Icon: Files },
  { to: '/quality', label: 'Data Quality', Icon: Database },
  { to: '/insights', label: 'AI Insights', Icon: Lightbulb },
]
