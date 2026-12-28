import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { formatExact, formatMoney } from '../../data/format'
import type { Money } from '../../data/types'
import styles from './Figure.module.css'

const EDGE = 12

/** An amount that opens to show its exact value and the filing it came from. */
export function Figure({ money, label }: { money: Money; label: string }) {
  const [open, setOpen] = useState(false)
  const [shift, setShift] = useState(0)
  const wrapper = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const { source, inr } = money

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !wrapper.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [open])

  // Keep the panel inside the window on narrow screens.
  useLayoutEffect(() => {
    if (!open || !wrapper.current || !panel.current) return
    const start = wrapper.current.getBoundingClientRect().left
    const overflow = start + panel.current.offsetWidth + EDGE - document.documentElement.clientWidth
    setShift(overflow > 0 ? -Math.min(overflow, start - EDGE) : 0)
  }, [open])

  return (
    <span className={styles.wrapper} ref={wrapper}>
      <button
        type="button"
        className={styles.value}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${formatMoney(inr)}. Show source`}
        onClick={() => setOpen(!open)}
      >
        {formatMoney(inr)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id={id}
            className={styles.panel}
            style={{ left: shift }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <dl>
              <div>
                <dt>Exact amount</dt>
                <dd>{formatExact(inr)}</dd>
              </div>
              <div>
                <dt>As filed</dt>
                <dd>
                  {source.original} {source.unit}
                </dd>
              </div>
              <div>
                <dt>Filing</dt>
                <dd>{source.filingId ?? 'No filing number'}</dd>
              </div>
              <div>
                <dt>Place in file</dt>
                <dd>{source.path}</dd>
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}
