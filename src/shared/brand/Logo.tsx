/** Original mark: a filed sheet whose contents climb in steps. */
export function LogoMark({ size = 32, sheet = '#0F6B4F', step = '#fff' }: { size?: number; sheet?: string; step?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M8 2h11l8 8v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill={sheet} />
      <path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="#FF9B6A" />
      <path
        d="M9.500 24.500h4.500v-4.500h4.500v-4.500h4.500"
        fill="none"
        stroke={step}
        strokeWidth="2.800"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ sheet, step }: { sheet?: string; step?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 750, fontSize: 22, letterSpacing: '-0.03em' }}>
      <LogoMark sheet={sheet} step={step} />
      FileSure
    </span>
  )
}
