/** Original mark: a filed sheet whose contents climb in steps. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M7 2h12l8 8v17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="var(--mark, #6246D9)" />
      <path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="var(--mark-fold, #B9ABF2)" />
      <path d="M9 25v-5M15.500 25v-9M22 25V14" stroke="var(--mark-bars, #fff)" strokeWidth="3.200" strokeLinecap="round" />
    </svg>
  )
}

export function Logo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, font: '800 23px/1 var(--head)', letterSpacing: '-0.035em' }}>
      <LogoMark />
      FileSure
    </span>
  )
}
