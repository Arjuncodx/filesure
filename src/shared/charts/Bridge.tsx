import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { Block, COLOR, Fills, Frame, HoverCard, hovered, still, TICK, type Drawn, type Tone } from './theme'
import { useStart } from './startWidth'

export interface Step {
  name: string
  /** For a total, the amount itself. For a step, the change, which may be negative. */
  inr: number
  total?: boolean
  tone: Tone
  note?: string
}
interface Row {
  step: Step
  name: string
  span: [number, number]
  end: number
}

/** A bridge: totals stand on the zero line, and each step starts where the one before it ended. */
export default function Bridge({ steps, label, height = '20rem' }: { steps: Step[]; label: string; height?: string }) {
  const spans = steps.reduce<[number, number, number][]>((all, step) => {
    const from = step.total ? 0 : (all.at(-1)?.[2] ?? 0)
    const end = from + step.inr
    return [...all, [Math.min(from, end), Math.max(from, end), end]]
  }, [])
  const unit = unitFor(spans.flat())
  const rows = steps.map((step, index): Row => {
    const [low = 0, high = 0, end = 0] = spans[index] ?? []
    return { step, name: step.name, span: [low / unit.size, high / unit.size], end: end / unit.size }
  })
  const ticks = ticksFor(rows.flatMap((row) => row.span), 5)
  const [floor, roof] = [ticks[0] ?? 0, ticks.at(-1) ?? 1]

  const start = useStart(640, parseFloat(height) * 16)
  const draw = (raw: unknown) => {
    const { x, y, width, height: tall, payload, background } = raw as Drawn<Row>
    const { step } = payload
    const down = step.inr < 0
    const area = background ?? { x, y, width, height: tall }
    const yOf = (value: number) => area.y + ((roof - value) / (roof - floor)) * area.height
    const isLast = payload === rows.at(-1)
    const size = Math.max(Math.abs(tall), 3)
    const top = Math.min(y, y + tall)
    return (
      <g>
        {!isLast && <path d={`M${x + width} ${yOf(payload.end)}H${area.x + area.width + (area.width - width) / 2}`} stroke={COLOR.slateMid} strokeDasharray="4 3" fill="none" />}
        <Block x={x} y={top} width={width} height={size} fill={`url(#bridge-${step.tone})`} round={step.total ? (down ? 'bottom' : 'top') : 'all'} />
        <text className={styles.value} data-loss={down} x={x + width / 2} y={down ? top + size + 17 : top - 8}>
          {step.total || down ? inUnit(step.inr, unit) : `+${inUnit(step.inr, unit)}`}
        </text>
      </g>
    )
  }

  return (
    <Frame height={height} label={`${label}, in ${unit.name}`}>
      <ul className="sr-only">
        {steps.map((step) => (
          <li key={step.name}>
            {step.name}: {formatShort(step.inr)}
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height="100%" initialDimension={start}>
        <BarChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <Fills id="bridge" />
          <CartesianGrid vertical={false} stroke={COLOR.grid} />
          <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={TICK} tickMargin={8} height={34} />
          <YAxis width={42} ticks={ticks} tickFormatter={(value: number) => String(value).replace('-', '−')} domain={[floor, roof]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
          {floor < 0 && <ReferenceLine y={0} stroke={COLOR.slateMid} />}
          <Tooltip
            cursor={{ fill: '#17161b', fillOpacity: 0.035 }}
            isAnimationActive={false}
            content={({ active, payload }) => {
              const row = hovered<Row>(active, payload)
              return row && <HoverCard title={row.name} rows={[[row.step.total ? 'Amount' : 'Change', formatShort(row.step.inr)]]} note={row.step.note ?? null} />
            }}
          />
          <Bar dataKey="span" shape={draw} maxBarSize={92} isAnimationActive={!still()} animationDuration={550} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  )
}
