import type { EChartsCoreOption } from 'echarts/core'
import { THRESHOLDS } from '../../config/thresholds'
import type { TrendPoint } from '../../data/chart'
import { formatCompact, formatMargin, formatMoney } from '../../data/format'
import { token } from '../../shared/token'

interface Settings {
  points: TrendPoint[]
  selectedYear: number
  showLikelyUnit: boolean
  width: number
}

const NARROW = 520

function tooltip(point: TrendPoint | undefined, showLikelyUnit: boolean): string {
  if (!point) return ''
  const row = (name: string, value: string) =>
    `<div style="display:flex;justify-content:space-between;gap:24px"><span>${name}</span><b>${value}</b></div>`
  if (point.missing) return `<b>${point.label}</b><br>No accounts in this file`
  const lines = [
    `<b>${point.label}</b>`,
    row('Revenue', point.revenue === null ? 'Not reported' : formatMoney(point.revenue)),
    row('Net profit', point.profit === null ? 'Not reported' : formatMoney(point.profit)),
    row('Profit margin', point.margin === null ? 'Not available' : formatMargin(point.margin)),
  ]
  if (point.ifLikelyUnit) {
    lines.push('Shown as filed. The unit looks wrong.')
    if (showLikelyUnit) {
      lines.push(row(`Revenue if in ${point.ifLikelyUnit.unit}`, formatMoney(point.ifLikelyUnit.revenue)))
    }
  }
  return lines.join('')
}

/** Revenue above, profit below: two panels that share years but not a scale. */
export function trendOption({ points, selectedYear, showLikelyUnit, width }: Settings): EChartsCoreOption {
  const narrow = width < NARROW
  const zoom = points.length >= THRESHOLDS.chartZoomFrom
  const ink = token('--ink')
  const soft = token('--ink-soft')
  const line = token('--line')
  const accent = token('--accent')
  const bad = token('--bad')
  const warn = token('--warn')
  const text = { fontFamily: token('--sans'), fontSize: 12, color: soft }
  const labels = points.map((point) => point.label)

  // Tints the selected year; the array has one colour per category, so it never repeats.
  const bands = {
    show: true,
    areaStyle: {
      color: points.map((point) => (point.year === selectedYear ? token('--accent-wash') : 'transparent')),
    },
  }
  const axis = (gridIndex: number, showLabels: boolean) => ({
    type: 'category',
    gridIndex,
    data: labels,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: line }, onZero: true },
    splitArea: bands,
    axisLabel: {
      ...text,
      show: showLabels,
      margin: 10,
      hideOverlap: true,
      fontSize: narrow ? 11 : 12,
      formatter: (label: string) => (narrow ? `’${label.slice(-2)}` : label.slice(2)),
    },
  })
  // One unit per axis, so ticks can be compared at a glance.
  const axisUnit = (metric: 'revenue' | 'profit') => {
    const largest = Math.max(...points.map((point) => Math.abs(point[metric] ?? 0)))
    return largest >= 1e7 ? { size: 1e7, name: ' cr' } : largest >= 1e5 ? { size: 1e5, name: ' lakh' } : { size: 1, name: '' }
  }
  // Both panels share a left edge wide enough for the longest label.
  const longest = Math.max(
    ...(['revenue', 'profit'] as const).map((metric) => {
      const { size, name } = axisUnit(metric)
      const largest = Math.max(...points.map((point) => Math.abs(point[metric] ?? 0)))
      return `−₹${formatCompact(Math.ceil(largest / size))}${name}`.length
    }),
  )
  const left = Math.max(narrow ? 58 : 72, longest * 6.5 + 14)
  const scale = (gridIndex: number, unit: { size: number; name: string }, splitNumber: number) => ({
    type: 'value',
    gridIndex,
    splitNumber,
    axisLabel: { ...text, fontSize: narrow ? 11 : 12, hideOverlap: true, formatter: (value: number) => `${value < 0 ? '−' : ''}₹${formatCompact(Math.abs(value) / unit.size)}${unit.name}` },
    splitLine: { lineStyle: { color: line } },
  })
  const title = (name: string, top: string | number) => ({
    text: name,
    left: 0,
    top,
    textStyle: { ...text, color: ink, fontSize: 13, fontWeight: 600 },
  })
  const bar = { type: 'bar', barMaxWidth: 34, barCategoryGap: '35%', cursor: 'pointer' }

  const guess = (metric: 'revenue' | 'profit', gridIndex: number) => ({
    ...bar,
    name: `${metric}-guess`,
    xAxisIndex: gridIndex,
    yAxisIndex: gridIndex,
    barGap: '-100%',
    z: 1,
    itemStyle: { color: token('--warn-wash'), borderColor: warn, borderWidth: 1.5, borderType: 'dashed', borderRadius: [4, 4, 0, 0] },
    data: points.map((point) => (showLikelyUnit ? (point.ifLikelyUnit?.[metric] ?? null) : null)),
  })
  const note = (name: string, show: (point: TrendPoint) => boolean, color: string) => ({
    type: 'scatter',
    name,
    silent: true,
    symbolSize: 0.1,
    data: points.map((point) => (show(point) ? 0 : null)),
    label: { ...text, show: true, color, formatter: name, rotate: 90, position: 'top', align: 'left', verticalAlign: 'middle', distance: 12 },
  })

  return {
    animationDuration: 240,
    animationDurationUpdate: 160,
    title: [title('Revenue', 0), title('Net profit', '59%')],
    grid: [
      { left, right: 8, top: 34, height: '42%' },
      { left, right: 8, top: '68%', bottom: zoom ? 66 : 30 },
    ],
    xAxis: [axis(0, false), axis(1, true)],
    yAxis: [scale(0, axisUnit('revenue'), 3), scale(1, axisUnit('profit'), 2)],
    axisPointer: { link: [{ xAxisIndex: 'all' }] },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0, 115, 155, 0.07)' } },
      confine: true,
      backgroundColor: token('--glass'),
      borderColor: line,
      extraCssText: 'backdrop-filter: blur(14px); max-width: 260px; white-space: normal;',
      textStyle: { ...text, fontSize: 13, color: ink },
      formatter: (items: { dataIndex: number }[]) => tooltip(points[items[0]?.dataIndex ?? -1], showLikelyUnit),
    },
    ...(zoom
      ? {
          dataZoom: [
            { type: 'slider', xAxisIndex: [0, 1], height: 22, bottom: 6, start: 100 - (narrow ? 800 : 1500) / points.length, end: 100, brushSelect: false },
          ],
        }
      : {}),
    series: [
      {
        ...bar,
        name: 'Revenue',
        z: 2,
        itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] },
        data: points.map((point) => ({
          value: point.revenue,
          ...(point.ifLikelyUnit ? { itemStyle: { color: warn } } : {}),
        })),
      },
      guess('revenue', 0),
      note('No accounts', (point) => point.missing, soft),
      note('Unit in doubt', (point) => point.ifLikelyUnit !== null && !showLikelyUnit, token('--warn-ink')),
      {
        ...bar,
        name: 'Net profit',
        xAxisIndex: 1,
        yAxisIndex: 1,
        z: 2,
        data: points.map((point) => ({
          value: point.profit,
          itemStyle: {
            color: point.ifLikelyUnit ? warn : (point.profit ?? 0) < 0 ? bad : accent,
            borderRadius: (point.profit ?? 0) < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0],
          },
        })),
      },
      guess('profit', 1),
    ],
  }
}
