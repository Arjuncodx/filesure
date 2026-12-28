import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** On a new page, start at the linked item, or at the top. Opens the item if it is folded. */
export function useScrollToTarget(ready: boolean) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!ready) return
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target instanceof HTMLDetailsElement) target.open = true
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo(0, 0)
  }, [pathname, hash, ready])
}
