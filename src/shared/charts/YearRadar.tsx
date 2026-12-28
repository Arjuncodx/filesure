import type { CSSProperties } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts'
import styles from './charts.module.css'
import { useStart } from './startWidth'
import { COLOR, Frame, still, TICK } from './theme'

export interface RadarAxis {
  name: string
  /** Share of the company's own best year, 0 to 100. A loss sits at the centre. */
  now: number
  before: number
}

/** One year against another, with every measure scaled to the company's own best year. */
export default function YearRadar({ axes, names, height = '17rem' }: { axes: RadarAxis[]; names: [string, string]; height?: string }) {
  const start = useStart(420, parseFloat(height) * 16)
  return (
    <>
      <p className={styles.caption} aria-hidden>
        <span style={{ '--key': COLOR.copper } as CSSProperties}>{names[0]}</span>
        <span data-dash style={{ '--key': COLOR.slate } as CSSProperties}>
          {names[1]}
        </span>
      </p>
      <Frame height={height} label={`${names[0]} against ${names[1]}, each as a share of the best year`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={start}>
          <RadarChart data={axes} outerRadius="88%" cy="62%" margin={{ top: 18, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <PolarGrid stroke={COLOR.axis} />
            <PolarAngleAxis dataKey="name" tick={{ ...TICK, fontSize: 12.5 }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={6} tick={false} axisLine={false} />
            <Radar dataKey="now" stroke={COLOR.copper} strokeWidth={2.2} fill={COLOR.copper} fillOpacity={0.16} dot={{ r: 4, fill: COLOR.copper, fillOpacity: 1, stroke: '#fff', strokeWidth: 1.5 }} isAnimationActive={!still()} animationDuration={550} />
            <Radar dataKey="before" stroke={COLOR.slate} strokeWidth={2} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
          </RadarChart>
        </ResponsiveContainer>
      </Frame>
    </>
  )
}
