import { formatDate } from '../../data/format'
import type { FundingEntry, FundingKind } from '../../data/funding'

export const FUNDING_NAMES: Record<FundingKind, string> = {
  capital: 'Starting capital',
  shares: 'New shares sold',
  loan: 'Loan registered',
  repaid: 'Loan marked repaid',
}
export const filedText = ({ filing }: FundingEntry): string => (filing.filed.iso ? formatDate(filing.filed.iso) : 'Not reported')
