import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { useReducedMotion } from 'framer-motion'

export const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3

/** Calls `draw` every frame while the footer is on screen, and never when it is not. `p` is how much of it has
 *  scrolled into view, 0 to 1, slightly smoothed. With reduced motion it draws
 *  the finished state once. */
export function useArrival(ref: RefObject<HTMLElement | null>, draw: (p: number) => void) {
  const calm = useReducedMotion() ?? false
  const latest = useRef(draw)
  useEffect(() => {
    latest.current = draw
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (calm) return latest.current(1)
    let frame = 0
    let last = 0
    let p = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const r = el.getBoundingClientRect()
      const seen = Math.min(1, Math.max(0, (window.innerHeight - r.top) / r.height))
      p += (seen - p) * (1 - Math.exp(-10 * dt))
      latest.current(p)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (!e.isIntersecting) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    latest.current(0)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
    }
  }, [ref, calm])
}
