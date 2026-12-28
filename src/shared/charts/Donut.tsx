import { Pie, PieChart, ResponsiveContainer } from 'recharts'
import styles from './charts.module.css'
import { Fills, Frame, still, type Tone } from './theme'

export interface Slice {
  name: string
  inr: number
  tone: Tone
}

/** A ring with its total in the middle. The amounts are always listed beside it. */
export default function Donut({ slices, middle, caption, size = '9.5rem' }: { slices: Slice[]; middle: string; caption: string; size?: string }) {
  const rows = slices.map((slice) => ({ name: slice.name, value: slice.inr, fill: `url(#donut-${slice.tone})` }))
  return (
    <div style={{ width: size, flex: 'none' }}>
      <Frame height={size} label={caption}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 152, height: 152 }}>
          <PieChart accessibilityLayer={false}>
            <Fills id="donut" />
            <Pie data={rows} dataKey="value" innerRadius="70%" outerRadius="98%" startAngle={90} endAngle={-270} minAngle={4} paddingAngle={rows.length > 1 ? 1.5 : 0} cornerRadius={3} stroke="none" rootTabIndex={-1} isAnimationActive={!still()} animationDuration={550} />
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.middle}>
          <strong>{middle}</strong>
          <span>{caption}</span>
        </div>
      </Frame>
    </div>
  )
}
