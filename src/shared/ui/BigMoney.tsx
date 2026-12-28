import { formatShort } from '../../data/format'

/** An amount with large digits and a smaller unit. */
export function BigMoney({ inr, className = '' }: { inr: number; className?: string }) {
  const text = formatShort(inr)
  const [, sign = '', digits = text, unit = ''] = /^(−?)₹([\d,.]+)\s?(.*)$/.exec(text) ?? []
  return (
    <span className={`number ${className}`}>
      {sign}₹{digits}
      {unit && <small> {unit}</small>}
    </span>
  )
}
