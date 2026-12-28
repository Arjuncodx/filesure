import { useEffect, useState } from 'react'

/** The id of the section around the upper middle of the screen. Watches; never moves the page. */
export function useActiveId(ids: string): string | null {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const watcher = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) setActive(seen.target.id)
      },
      { rootMargin: '-35% 0px -60%' },
    )
    for (const id of ids.split(' ')) {
      const section = document.getElementById(id)
      if (section) watcher.observe(section)
    }
    return () => watcher.disconnect()
  }, [ids])
  return active
}
