import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { StartWidth } from './startWidth'

/** The chart library is large, so it loads after the page's words, and only for charts near the screen. */
const LazyRevenue = lazy(() => import('./RevenueChart'))
const LazyProfit = lazy(() => import('./ProfitChart'))
const LazyBridge = lazy(() => import('./Bridge'))
const LazyDonut = lazy(() => import('./Donut'))
const LazyStack = lazy(() => import('./StackChart'))
const LazyRadar = lazy(() => import('./YearRadar'))

/** Browsers without this feature, and tests, draw every chart straight away. */
const canWatch = typeof IntersectionObserver !== 'undefined'

/** Keeps a chart's space until it is needed. The space also gives the chart its width, so it is drawn once, not twice. */
function Hold({ height, width, fill = false, children }: { height: string; width?: string; fill?: boolean; children: ReactNode }) {
  const space = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState<{ width: number | null } | null>(canWatch ? null : { width: null })

  useEffect(() => {
    if (!space.current || near) return
    const watch = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) setNear({ width: seen.boundingClientRect.width })
      },
      { rootMargin: '300px' },
    )
    watch.observe(space.current)
    const all = () => setNear({ width: null })
    window.addEventListener('beforeprint', all)
    return () => {
      watch.disconnect()
      window.removeEventListener('beforeprint', all)
    }
  }, [near])

  const empty = <div ref={space} style={fill ? { flex: 1, minHeight: height } : { height, width, flex: 'none' }} role="status" aria-label="Drawing the chart" />
  if (!near) return empty
  return (
    <StartWidth.Provider value={near.width}>
      <Suspense fallback={empty}>{children}</Suspense>
    </StartWidth.Provider>
  )
}

export const RevenueChart = (props: ComponentProps<typeof LazyRevenue>) => <Hold height={props.height ?? '20rem'} fill={props.fill}><LazyRevenue {...props} /></Hold>
export const ProfitChart = (props: ComponentProps<typeof LazyProfit>) => <Hold height={`calc(${props.height ?? '11rem'} + ${props.marginHeight ?? '6.25rem'} + 2.375rem)`}><LazyProfit {...props} /></Hold>
export const Bridge = (props: ComponentProps<typeof LazyBridge>) => <Hold height={props.height ?? '20rem'}><LazyBridge {...props} /></Hold>
export const Donut = (props: ComponentProps<typeof LazyDonut>) => <Hold height={props.size ?? '9.5rem'} width={props.size ?? '9.5rem'}><LazyDonut {...props} /></Hold>
export const StackChart = (props: ComponentProps<typeof LazyStack>) => <Hold height="21rem"><LazyStack {...props} /></Hold>
export const YearRadar = (props: ComponentProps<typeof LazyRadar>) => <Hold height="18.5rem"><LazyRadar {...props} /></Hold>
