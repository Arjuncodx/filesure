import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { formatMoney } from '../../data/format'

/** An amount with large digits and a smaller ₹ and unit. Counts up once when first shown. */
export function BigMoney({ inr, className, delay = 0 }: { inr: number; className?: string; delay?: number }) {
  const text = formatMoney(inr)
  const [, sign = '', digits = text, unit = ''] = /^(−?)₹([\d,.]+)\s?(.*)$/.exec(text) ?? []
  const node = useRef<HTMLSpanElement>(null)
  const tail = useRef<HTMLSpanElement>(null)
  const [whole = '', fraction = ''] = digits.split('.')
  const still = useReducedMotion()

  useEffect(() => {
    const element = node.current
    if (!element || still) return
    const show = (text: string) => {
      const [before = '', after = ''] = text.split('.')
      element.textContent = before
      if (tail.current) tail.current.textContent = after
    }
    const target = Number(digits.replaceAll(',', ''))
    const decimals = fraction.length
    const controls = animate(0, target, {
      duration: 0.9,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (value) => {
        show(value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }))
      },
      // Always end on the formatted figure itself, never on a rounded animation frame.
      onComplete: () => show(digits),
    })
    return () => {
      controls.stop()
      show(digits)
    }
  }, [digits, fraction, delay, still])

  return (
    <span className={className} role="text" aria-label={text}>
      <span aria-hidden>
        <small>{sign}₹</small>
        <span ref={node}>{whole}</span>
        {fraction && (
          <>
            <span style={{ fontVariantNumeric: 'normal' }}>.</span>
            <span ref={tail}>{fraction}</span>
          </>
        )}
        {unit && <small> {unit}</small>}
      </span>
    </span>
  )
}
