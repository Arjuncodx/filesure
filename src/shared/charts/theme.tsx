import { useContext, useState, type ReactNode } from 'react'
import styles from './charts.module.css'
import { StartWidth } from './startWidth'

export const COLOR = {
  copper: '#c85a32',
  bronze: '#8f3d1e',
  terracotta: '#d97a54',
  sand: '#eed8ce',
  slate: '#3f3e46',
  slateMid: '#787680',
  bad: '#a63a2b',
  warn: '#9e6b1e',
  grid: '#ebe8e1',
  axis: '#d8d4cb',
  text: '#5c5b63',
} as const

export const TICK = { fill: COLOR.text, fontSize: 12 } as const
/** Bars grow in once, briefly. Nothing moves for people who prefer less motion. */
export const still = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type Tone = 'copper' | 'bronze' | 'slate' | 'sand' | 'bad'
const LIGHT: Record<Tone, [string, string]> = {
  copper: ['#d9764f', '#b84f2a'],
  bronze: ['#a5502f', '#7c3318'],
  slate: ['#56555e', '#35343b'],
  sand: ['#f3e2da', '#e6cbbe'],
  bad: ['#b9503f', '#98321f'],
}

/** Shared fills. Each chart has its own copy, so its ids carry the chart's name. */
export function Fills({ id }: { id: string }) {
  return (
    <defs>
      {(Object.keys(LIGHT) as Tone[]).map((tone) => (
        <linearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LIGHT[tone][0]} />
          <stop offset="1" stopColor={LIGHT[tone][1]} />
        </linearGradient>
      ))}
      <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={COLOR.bronze} stopOpacity="0.26" />
        <stop offset="1" stopColor={COLOR.bronze} stopOpacity="0.02" />
      </linearGradient>
      <pattern id={`${id}-doubt`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="#f8f0e2" />
        <rect width="3" height="6" fill={COLOR.warn} />
      </pattern>
    </defs>
  )
}

interface BlockProps {
  x: number
  y: number
  width: number
  height: number
  fill: string
  /** Which corners are rounded: the top, the bottom for a loss, or all four for a floating step. */
  round?: 'top' | 'bottom' | 'all'
}

/** One bar with softly rounded corners and a fine light edge along its top and left. */
export function Block({ x, y, width, height, fill, round = 'top' }: BlockProps) {
  if (height <= 0 || width <= 0) return null
  const r = Math.min(6, height / (round === 'all' ? 2 : 1), width / 2)
  const [top, bottom] = [round === 'bottom' ? 0 : r, round === 'top' ? 0 : r]
  const [right, low] = [x + width, y + height]
  const shape = `M${x} ${low - bottom}V${y + top}Q${x} ${y} ${x + top} ${y}H${right - top}Q${right} ${y} ${right} ${y + top}V${low - bottom}Q${right} ${low} ${right - bottom} ${low}H${x + bottom}Q${x} ${low} ${x} ${low - bottom}Z`
  return (
    <>
      <path d={shape} fill={fill} />
      {height > 12 && round !== 'bottom' && (
        <path d={`M${x + 1.5} ${low - bottom - 2}V${y + top}Q${x + 1.5} ${y + 1.5} ${x + top} ${y + 1.5}H${right - top}`} fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="1.5" />
      )}
    </>
  )
}

/** Nine years do not fit across a phone as FY17, FY18… so they shorten to ’17, ’18… */
export function useYearLabels(count: number) {
  const [width, setWidth] = useState(useContext(StartWidth) ?? 640)
  const tight = width / count < 44
  /** On the narrowest charts only every other figure fits, counted from the one that matters most. */
  const fits = (index: number, from: number) => width / count >= 32 || (index - from) % 2 === 0
  return { tight, fits, onResize: setWidth, yearLabel: (name: string) => (tight ? name.replace('FY', '’') : name) }
}

/** The white card that follows the pointer. */
export function HoverCard({ title, rows, note }: { title: string; rows: [string, string][]; note?: string | null }) {
  return (
    <div className={styles.hover}>
      <p>{title}</p>
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {note && <small>{note}</small>}
    </div>
  )
}

/** What Recharts hands to a drawing function, reduced to what is used here. */
export interface Drawn<Row> {
  x: number
  y: number
  width: number
  height: number
  payload: Row
  background?: { x: number; y: number; width: number; height: number }
}

/** The row under the pointer, or null. */
export const hovered = <Row,>(active: unknown, payload: unknown): Row | null => {
  if (active !== true || !Array.isArray(payload)) return null
  const [first] = payload as { payload?: Row }[]
  return first?.payload ?? null
}

/** Holds a chart at a set height. With `fill`, that is the least height, and it grows to the height of its card. */
export const Frame = ({ height, label, fill = false, children }: { height: string; label: string; fill?: boolean; children: ReactNode }) => (
  <div className={styles.frame} style={fill ? { flex: 1, minHeight: height } : { height }} role="group" aria-label={label}>
    {fill ? <div className={styles.fill}>{children}</div> : children}
  </div>
)
