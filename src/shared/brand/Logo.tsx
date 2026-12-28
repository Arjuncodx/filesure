/** Original mark: two ledger brackets that lock into a hexagon, with a stepped entry between them. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" strokeWidth="3.2" strokeLinejoin="miter" aria-hidden>
      <path d="M18.500 3.600 16 2.200 4.200 9v14l5.300 3.100" stroke="#C85A32" />
      <path d="M13.500 28.400 16 29.800 27.800 23V9l-5.300-3.100" stroke="#E08968" />
      <path d="M10.200 20.500V13l8.300-4.800M21.800 11.500V19l-8.300 4.800" stroke="#C85A32" strokeWidth="2.8" />
      <path d="m12.800 17 6.400-3.700" stroke="#E08968" strokeWidth="2.800" />
    </svg>
  )
}
