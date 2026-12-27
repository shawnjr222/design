import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

/**
 * True once the element has gone off the top of the screen. Entrances play only on the way down: anything already
 * passed is simply in place when the visitor scrolls back up. `peek` is how much of it may still be showing.
 */
export function usePassed(ref: RefObject<Element | null>, peek = 0) {
  const [passed, setPassed] = useState(false)

  useEffect(() => {
    if (passed) return
    // Only a real scroll counts, never the first layout, which can happen before a new page is back at the top.
    const check = () => {
      const r = ref.current?.getBoundingClientRect()
      if (r && r.height > 0 && r.bottom <= r.height * peek) setPassed(true)
    }
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [ref, peek, passed])

  return passed
}
