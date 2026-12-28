import { formatMoney } from '../../data/format'

/** An amount with large digits and a smaller ₹ and unit. */
export function BigMoney({ inr, className = '' }: { inr: number; className?: string }) {
  const text = formatMoney(inr)
  const [, sign = '', digits = text, unit = ''] = /^(−?)₹([\d,.]+)\s?(.*)$/.exec(text) ?? []
  return (
    <span className={`number ${className}`}>
      <small>{sign}₹</small>
      {digits}
      {unit && <small> {unit}</small>}
    </span>
  )
}
