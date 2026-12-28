import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CSSProperties } from 'react'
import { formatFy, formatFyLong, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { Block, COLOR, Fills, Frame, HoverCard, hovered, still, TICK, useYearLabels, type Drawn } from './theme'
import { useStart } from './startWidth'

export interface StackPoint {
  year: number
  lower: number
  upper: number
}
interface Row {
  point: StackPoint
  name: string
  lower: number
  upper: number
}

const total = (point: StackPoint | undefined): number | null => (point ? point.lower + point.upper : null)

/** Two amounts stacked by year, with the total on top. */
export default function StackChart({ points, names, label, height = '19rem' }: { points: StackPoint[]; names: [string, string]; label: string; height?: string }) {
  const unit = unitFor(points.map((point) => point.lower + point.upper))
  const rows = points.map((point): Row => ({ point, name: formatFy(point.year), lower: point.lower / unit.size, upper: point.upper / unit.size }))
  const start = useStart(640, parseFloat(height) * 16)
  const { tight, onResize, yearLabel } = useYearLabels(rows.length)
  const ticks = ticksFor(rows.map((row) => row.lower + row.upper))
  const part = (which: 'lower' | 'upper') => (raw: unknown) => {
    const { x, y, width, height: tall, payload } = raw as Drawn<Row>
    const { point } = payload
    const isTop = which === 'upper' ? point.upper > 0 : point.upper === 0
    if (point[which] === 0) return <g />
    const size = Math.max(tall - (which === 'upper' ? 2 : 0), 3)
    const top = Math.min(y, y + tall - size)
    return (
      <g>
        <Block x={x} y={top} width={width} height={size} fill={`url(#stack-${which === 'lower' ? 'copper' : 'slate'})`} round="top" />
        {isTop && (!tight || point === rows.at(-1)?.point || point.lower + point.upper !== total(points[points.indexOf(point) + 1])) && (
          <text className={styles.value} x={x + width / 2} y={top - 8}>
            {inUnit(point.lower + point.upper, unit)}
          </text>
        )}
      </g>
    )
  }
  return (
    <>
      <Frame height={height} label={`${label}, in ${unit.name}`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={start} onResize={onResize}>
          <BarChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <Fills id="stack" />
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={TICK} tickFormatter={yearLabel} tickMargin={8} height={28} />
            <YAxis width={42} ticks={ticks} domain={[0, ticks.at(-1) ?? 1]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
            <Tooltip
              cursor={{ fill: '#17161b', fillOpacity: 0.035 }}
              isAnimationActive={false}
              content={({ active, payload }) => {
                const row = hovered<Row>(active, payload)
                if (!row) return null
                const { lower, upper, year } = row.point
                return <HoverCard title={`Up to ${formatFyLong(year)}`} rows={[[names[0], formatShort(lower)], [names[1], formatShort(upper)], ['Total', formatShort(lower + upper)]]} />
              }}
            />
            <Bar dataKey="lower" stackId="all" shape={part('lower')} maxBarSize={60} isAnimationActive={!still()} animationDuration={550} />
            <Bar dataKey="upper" stackId="all" shape={part('upper')} maxBarSize={60} isAnimationActive={!still()} animationDuration={550} />
          </BarChart>
        </ResponsiveContainer>
      </Frame>
      <p className={styles.caption} aria-hidden style={{ justifyContent: 'center', marginTop: 8 }}>
        <span data-block style={{ '--key': COLOR.copper } as CSSProperties}>{names[0]}</span>
        <span data-block style={{ '--key': COLOR.slate } as CSSProperties}>{names[1]}</span>
      </p>
    </>
  )
}
