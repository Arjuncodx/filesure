/** Text that never breaks a financial year or an amount across two lines. */
export function Prose({ children }: { children: string }) {
  return children
    .split(/(FY\d{4}-\d{2}|[+−]?₹[\d,.]+ (?:lakh|crore))/)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} style={{ whiteSpace: 'nowrap' }}>
          {part}
        </span>
      ) : (
        part
      ),
    )
}
