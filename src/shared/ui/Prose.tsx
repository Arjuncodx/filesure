import { shortUnits } from '../../data/format'

/** Text that never breaks a year or an amount across two lines. Amounts get their short units here: ₹11.25 Cr. */
export function Prose({ children }: { children: string }) {
  return children
    .split(/((?:FY)?\d{4}[-–]\d{2}(?!\d)|[+−]?₹[\d,.]+(?: (?:lakh|crore|லட்சம்|கோடி|लाख|करोड़))?)/)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} style={{ whiteSpace: 'nowrap' }}>
          {shortUnits(part)}
        </span>
      ) : (
        part
      ),
    )
}
