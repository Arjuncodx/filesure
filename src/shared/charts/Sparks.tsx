/** Small drawings for number cards. Decorative: the card always prints the figures. */

const [W, H] = [76, 34]

export function SparkBars({ values }: { values: (number | null)[] }) {
  const tallest = Math.max(1, ...values.map((value) => Math.abs(value ?? 0)))
  const slot = W / Math.max(values.length, 1)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {values.map((value, index) => {
        const tall = Math.max(2, (Math.abs(value ?? 0) / tallest) * H)
        const last = index === values.length - 1
        return value === null ? (
          <rect key={index} x={index * slot + 1.5} y={H - 13} width={slot - 3} height={12.5} rx="1.5" fill="none" stroke="#b5b3bc" strokeDasharray="2 2" />
        ) : (
          <rect key={index} x={index * slot + 1} y={H - tall} width={slot - 2} height={tall} rx="1.5" fill={last ? '#c85a32' : '#e4b8a4'} />
        )
      })}
    </svg>
  )
}

/** Breaks where a year is missing or cannot be compared. */
export function SparkLine({ values, color = '#8f3d1e' }: { values: (number | null)[]; color?: string }) {
  const known = values.filter((value) => value !== null)
  if (known.length === 0) return null
  const [low, high] = [Math.min(0, ...known), Math.max(0, ...known)]
  const at = (value: number, index: number): [number, number] => [4 + (index / Math.max(values.length - 1, 1)) * (W - 8), 4 + ((high - value) / (high - low || 1)) * (H - 8)]
  const runs = values.reduce<[number, number][][]>((all, value, index) => {
    if (value === null) return [...all, []]
    return [...all.slice(0, -1), [...(all.at(-1) ?? []), at(value, index)]]
  }, [[]])
  const zero = at(0, 0)[1]
  const segments = runs.filter((run) => run.length > 0)
  const end = segments.at(-1)?.at(-1)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <path d={`M0 ${zero}H${W}`} stroke="#d8d4cb" />
      {/* A dashed link marks years that are left out. */}
      {segments.slice(1).map((run, index) => {
        const [from, to] = [segments[index]?.at(-1), run[0]]
        return from && to && <path key={`gap-${index}`} d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={color} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 3" />
      })}
      {segments
        .filter((run) => run.length > 1)
        .map((run, index) => {
          const line = run.map(([x, y]) => `${x} ${y}`).join('L')
          return (
            <g key={index}>
              <path d={`M${run[0]?.[0] ?? 0} ${zero}L${line}L${run.at(-1)?.[0] ?? 0} ${zero}Z`} fill={color} fillOpacity="0.13" />
              <path d={`M${line}`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )
        })}
      {end && <circle cx={end[0]} cy={end[1]} r="3.2" fill={color} stroke="#fff" strokeWidth="1.5" />}
    </svg>
  )
}

const arc = (share: number): string => {
  const angle = Math.PI * (1 - Math.max(0.001, Math.min(1, share)))
  return `M8 40A28 28 0 0 1 ${36 + 28 * Math.cos(angle)} ${40 - 28 * Math.sin(angle)}`
}

/** A half-circle gauge. `share` runs from 0 to 1. */
export function MiniGauge({ share, title }: { share: number; title: string }) {
  const angle = Math.PI * (1 - Math.max(0, Math.min(1, share)))
  return (
    <svg width="72" height="46" viewBox="0 0 72 46" aria-hidden>
      <title>{title}</title>
      <path d={arc(1)} fill="none" stroke="#e6e3dc" strokeWidth="8" />
      {share > 0 && <path d={arc(share)} fill="none" stroke="#c85a32" strokeWidth="8" />}
      <path d={`M36 40L${36 + 20 * Math.cos(angle)} ${40 - 20 * Math.sin(angle)}`} stroke="#3f3e46" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="36" cy="40" r="3.5" fill="#3f3e46" />
    </svg>
  )
}

/** One bar split into parts. */
export function SplitBar({ parts }: { parts: { inr: number; color: string }[] }) {
  const total = parts.reduce((sum, part) => sum + part.inr, 0)
  if (total <= 0) return null
  return (
    <span style={{ display: 'flex', gap: 2, width: W, height: 12 }} aria-hidden>
      {parts.map((part, index) => (
        <i key={index} style={{ flex: `${part.inr} 0 3px`, borderRadius: 3, background: part.color }} />
      ))}
    </span>
  )
}

/** Filled dots, one per person or year. */
export function Dots({ count, of }: { count: number; of: number }) {
  return (
    <span style={{ display: 'flex', gap: 4 }} aria-hidden>
      {Array.from({ length: Math.min(of, 9) }, (_, index) => (
        <i key={index} style={{ width: 10, height: 10, borderRadius: '50%', background: index < count ? '#c85a32' : '#e6e3dc' }} />
      ))}
    </span>
  )
}

/** A ring that shows a part of a whole. */
export function Ring({ share, size = 18, width = 3 }: { share: number; size?: number; width?: number }) {
  const r = (size - width) / 2
  const around = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e6e3dc" strokeWidth={width} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#c85a32" strokeWidth={width} strokeLinecap="round" strokeDasharray={`${around * share} ${around}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  )
}
