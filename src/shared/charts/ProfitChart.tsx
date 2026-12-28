import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { useStart } from './startWidth'
import { COLOR, Fills, Frame, HoverCard, hovered, still, TICK, useYearLabels } from './theme'

interface Row {
  point: TrendPoint
  name: string
  profit: number | null
  margin: number | null
}
interface DotProps {
  cx?: number
  cy?: number
  index?: number
  payload?: Row
}

const card = (active: unknown, payload: unknown) => {
  const row = hovered<Row>(active, payload)
  if (!row) return null
  const { point } = row
  return (
    <HoverCard
      title={formatFyLong(point.year)}
      rows={[
        [(point.profit ?? 0) < 0 ? 'Loss' : 'Profit', point.profit === null ? 'Not reported' : formatShort(Math.abs(point.profit))],
        ['Margin', point.margin === null ? 'Not reported' : formatMargin(point.margin)],
      ]}
      note={point.ifLikelyUnit ? 'Left out of the line: the unit looks wrong.' : null}
    />
  )
}

/** Profit on its own scale, with the margin in a separate strip below. The two never share an axis. */
export default function ProfitChart({ points, height = '11rem', marginHeight = '6.25rem' }: { points: TrendPoint[]; height?: string; marginHeight?: string }) {
  const unit = unitFor(points.map((point) => (point.ifLikelyUnit ? 0 : (point.profit ?? 0))))
  const rows = points.map(
    (point): Row => ({
      point,
      name: formatFy(point.year),
      profit: point.profit === null || point.ifLikelyUnit ? null : point.profit / unit.size,
      margin: point.margin === null ? null : point.margin * 100,
    }),
  )
  const start = useStart(420, parseFloat(height) * 16)
  const { fits, onResize, yearLabel } = useYearLabels(rows.length)
  const ticks = ticksFor(rows.map((row) => row.profit ?? 0), 4)
  const percent = ticksFor(rows.map((row) => row.margin ?? 0), 3)
  const last = rows.findLastIndex((row) => row.profit !== null)
  const axis = { interval: 0 as const, tickLine: false, axisLine: false, tick: TICK, tickMargin: 6 }

  const dot = ({ cx, cy, index = 0, payload }: DotProps) => {
    const value = payload?.point.profit
    if (cx === undefined || cy === undefined || payload?.profit === null || value === null || value === undefined) return <g key={index} />
    const loss = value < 0
    return (
      <g key={index}>
        <circle cx={cx} cy={cy} r={index === last ? 5 : 4} fill={loss ? COLOR.bad : COLOR.bronze} stroke="#fff" strokeWidth={2} />
        {fits(index, last) && (
          <text className={styles.value} data-loss={loss} x={cx} y={loss ? cy + 18 : cy - 10} textAnchor="middle">
            {inUnit(value, unit)}
          </text>
        )}
      </g>
    )
  }

  return (
    <div className={styles.pair}>
      <Frame height={height} label={`Profit by year in ${unit.name}`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={start}>
          <AreaChart data={rows} syncId="profit" margin={{ top: 20, right: 18, bottom: 4, left: 0 }} accessibilityLayer={false}>
            <Fills id="profit" />
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" hide padding={{ left: 14, right: 6 }} />
            <YAxis width={38} ticks={ticks} tickFormatter={(value: number) => String(value).replace('-', '−')} domain={[ticks[0] ?? 0, ticks.at(-1) ?? 1]} interval={0} tickLine={false} axisLine={false} tick={TICK} />
            <ReferenceLine y={0} stroke={COLOR.slateMid} strokeOpacity={0.6} />
            <Tooltip cursor={{ stroke: COLOR.axis }} isAnimationActive={false} content={({ active, payload }) => card(active, payload)} />
            <Area type="monotone" dataKey="profit" baseValue={0} stroke={COLOR.bronze} strokeWidth={2.2} fill="url(#profit-fade)" dot={dot} activeDot={false} connectNulls={false} isAnimationActive={!still()} animationDuration={550} />
          </AreaChart>
        </ResponsiveContainer>
      </Frame>
      <Frame height={marginHeight} label="Profit margin by year, in percent">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ ...start, height: parseFloat(marginHeight) * 16 }} onResize={onResize}>
          <LineChart data={rows} syncId="profit" margin={{ top: 8, right: 18, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" {...axis} tickFormatter={yearLabel} height={24} padding={{ left: 14, right: 6 }} />
            <YAxis width={38} ticks={percent} domain={[percent[0] ?? 0, percent.at(-1) ?? 1]} tickFormatter={(value: number) => `${String(value).replace('-', '−')}%`} interval={0} tickLine={false} axisLine={false} tick={TICK} />
            <Tooltip cursor={{ stroke: COLOR.axis }} isAnimationActive={false} content={({ active, payload }) => (active ? <span hidden>{String(payload.length)}</span> : null)} />
            <Line type="monotone" dataKey="margin" stroke={COLOR.slate} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3.5, fill: COLOR.slate, stroke: '#fff', strokeWidth: 1.5, strokeDasharray: '0' }} activeDot={false} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </Frame>
      <p className={styles.caption} aria-hidden>
        <span style={{ '--key': COLOR.bronze } as CSSProperties}>Profit ({unit.name})</span>
        <span data-dash style={{ '--key': COLOR.slate } as CSSProperties}>
          Margin (%)
        </span>
      </p>
    </div>
  )
}
