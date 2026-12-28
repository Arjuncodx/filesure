import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '../../data/chart'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { useStart } from './startWidth'
import { Block, COLOR, type Drawn, Fills, Frame, HoverCard, hovered, still, TICK, useYearLabels } from './theme'

interface Row {
  point: TrendPoint
  name: string
  /** Bar height in the chart's unit. A missing year has no height and is drawn as a dashed gap. */
  value: number
  /** Joins only years that can be compared, so it breaks at a gap or a doubtful year. */
  line: number | null
}

const spoken = (point: TrendPoint): string => {
  if (point.missing) return `${point.label}: no accounts on file. Open the year`
  const money = (inr: number | null, word: string) => (inr === null ? `${word} not reported` : `${inr < 0 ? 'loss' : word} ${formatShort(Math.abs(inr))}`)
  return `${point.label}: ${money(point.revenue, 'revenue')}, ${money(point.profit, 'profit')}${point.ifLikelyUnit ? ', unit in doubt' : ''}. Open the year`
}

/** Revenue by year. Each year is a button that opens its story. */
export default function RevenueChart({ points, current, height = '20rem', fill = false, onOpen }: { points: TrendPoint[]; current: number; height?: string; fill?: boolean; onOpen: (year: number, from: Element) => void }) {
  const unit = unitFor(points.map((point) => point.revenue ?? 0))
  const rows = points.map((point): Row => {
    const value = point.revenue === null ? 0 : point.revenue / unit.size
    return { point, name: formatFy(point.year), value, line: point.revenue === null || point.ifLikelyUnit ? null : value }
  })
  const currentAt = rows.findIndex((row) => row.point.year === current)
  const ticks = ticksFor(rows.map((row) => row.value))
  const start = useStart(640, parseFloat(height) * 16)
  const { tight, fits, onResize, yearLabel } = useYearLabels(rows.length)

  const draw = (raw: unknown) => {
    const { x, y, width, height: tall, payload, background } = raw as Drawn<Row>
    const { point } = payload
    const area = background ?? { x, y, width, height: tall }
    const floor = area.y + area.height
    const doubt = point.ifLikelyUnit !== null
    const middle = x + width / 2
    const open = (target: Element) => onOpen(point.year, target)
    return (
      <g
        className={styles.year}
        role="button"
        tabIndex={0}
        aria-label={spoken(point)}
        onClick={(event) => open(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          open(event.currentTarget)
        }}
      >
        <rect className={styles.hit} x={area.x} y={area.y} width={area.width} height={area.height + 26} rx="6" />
        {point.revenue === null ? (
          <>
            <rect className={styles.gap} x={x + 0.5} y={floor - 92} width={width - 1} height={92} rx="6" />
            <text className={styles.gapText} transform={`translate(${middle + 4} ${floor - 46}) rotate(-90)`}>
              {point.missing ? 'No accounts' : 'Not reported'}
            </text>
          </>
        ) : (
          <>
            <Block x={x} y={Math.min(y, floor - 3)} width={width} height={Math.max(tall, 3)} fill={`url(#revenue-${doubt ? 'doubt' : 'copper'})`} />
            {doubt && (
              <text className={styles.value} data-doubt x={middle} y={floor - (tight ? 10 : 25)}>
                <tspan x={middle}>{tight ? '?' : 'Unit in'}</tspan>
                {!tight && (
                  <tspan x={middle} dy="15">
                    doubt
                  </tspan>
                )}
              </text>
            )}
          </>
        )}
      </g>
    )
  }

  /** The figures are drawn with the line's dots, so the line never crosses them. */
  const dot = ({ cx, cy, index = 0, payload }: { cx?: number; cy?: number; index?: number; payload?: Row }) => {
    const revenue = payload?.point.revenue
    if (cx === undefined || cy === undefined || revenue === null || revenue === undefined || payload?.line === null) return <g key={index} />
    return (
      <g key={index}>
        <circle cx={cx} cy={cy} r={4.5} fill={COLOR.slate} stroke="#fff" strokeWidth={2} />
        {fits(index, currentAt) && (
          <text className={styles.value} data-now={index === currentAt} x={cx} y={cy - 13} aria-hidden>
            {inUnit(revenue, unit)}
          </text>
        )}
      </g>
    )
  }

  return (
    <Frame height={height} fill={fill} label={`Revenue by year in ${unit.name}`}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={start} onResize={onResize}>
        <ComposedChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <Fills id="revenue" />
          <CartesianGrid vertical={false} stroke={COLOR.grid} />
          <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={TICK} tickFormatter={yearLabel} tickMargin={8} height={28} />
          <YAxis width={42} ticks={ticks} domain={[0, ticks.at(-1) ?? 1]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
          <Tooltip
            cursor={false}
            isAnimationActive={false}
            content={({ active, payload }) => {
              const row = hovered<Row>(active, payload)
              if (!row) return null
              const { point } = row
              return (
                <HoverCard
                  title={formatFyLong(point.year)}
                  rows={[
                    ['Revenue', point.revenue === null ? 'Not reported' : formatShort(point.revenue)],
                    [(point.profit ?? 0) < 0 ? 'Loss' : 'Profit', point.profit === null ? 'Not reported' : formatShort(Math.abs(point.profit))],
                    ...(point.margin === null ? [] : ([['Margin', formatMargin(point.margin)]] as [string, string][])),
                  ]}
                  note={point.ifLikelyUnit ? 'Shown as filed. The unit looks wrong.' : 'Click for the full story'}
                />
              )
            }}
          />
          <Bar dataKey="value" shape={draw} maxBarSize={66} isAnimationActive={!still()} animationDuration={550} />
          <Line dataKey="line" stroke={COLOR.slate} strokeWidth={2} dot={dot} activeDot={false} connectNulls={false} isAnimationActive={false} style={{ pointerEvents: 'none' }} />
        </ComposedChart>
      </ResponsiveContainer>
    </Frame>
  )
}
