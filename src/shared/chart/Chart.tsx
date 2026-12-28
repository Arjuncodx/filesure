import { BarChart, ScatterChart } from 'echarts/charts'
import { DataZoomComponent, GridComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { init, use as register, type EChartsCoreOption, type EChartsType } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { useEffect, useRef } from 'react'

register([BarChart, ScatterChart, DataZoomComponent, GridComponent, TitleComponent, TooltipComponent, SVGRenderer])

interface Props {
  /** Builds the chart for the width available, so labels can adapt. */
  build: (width: number) => EChartsCoreOption
  label: string
  className?: string
  /** Called with the category index when a column is clicked or tapped. */
  onPick?: (index: number) => void
}

/** The only place that talks to ECharts. */
export function Chart({ build, label, className, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)
  const latest = useRef({ build, onPick })

  useEffect(() => {
    latest.current = { build, onPick }
    const { current } = chart
    if (current) current.setOption(build(current.getWidth()), { notMerge: true })
  }, [build, onPick])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const instance = init(element, undefined, { renderer: 'svg' })
    chart.current = instance
    instance.setOption(latest.current.build(instance.getWidth()))
    instance.getZr().on('click', (event) => {
      const index: unknown = instance.convertFromPixel({ xAxisIndex: 0 }, event.offsetX)
      if (typeof index === 'number' && index >= 0) latest.current.onPick?.(index)
    })
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === instance.getWidth() && element.clientHeight === instance.getHeight()) return
      instance.resize()
      instance.setOption(latest.current.build(instance.getWidth()), { notMerge: true })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      instance.dispose()
      chart.current = null
    }
  }, [])

  return <div ref={host} role="img" aria-label={label} className={className} />
}
