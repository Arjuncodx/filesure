import { useEffect, useState } from 'react'

/** The section currently being read: the last one whose top has passed the upper part of the window. */
export function useActiveSection(ids: string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  const key = ids.join(' ')

  useEffect(() => {
    if (!enabled) return
    const update = () => {
      const all = key.split(' ')
      const passed = all.filter((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        return top !== undefined && top < window.innerHeight * 0.35
      })
      setActive(passed.at(-1) ?? all[0] ?? null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [enabled, key])

  return active
}
