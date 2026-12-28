import { useLayoutEffect, useRef, useState } from 'react'
import { Painting } from './painting/Painting'
import { ReadyReveal } from './ReadyReveal'

type Props = { look: 'design' | 'yoga'; ready: boolean; delay: number; className?: string }

/** The page's painting. On the first load it is the opening itself; after that it arrives like everything else. */
export function HeroPainting({ look, ready, delay, className = '' }: Props) {
  const [opens] = useState(!ready)
  if (opens) return <Opening look={look} className={className} />
  return (
    <ReadyReveal ready={ready} delay={delay} y={36} amount={0.05} className={className}>
      <Painting look={look} />
    </ReadyReveal>
  )
}

/** The whole screen is the painting, then it steps back into its frame. */
function Opening({ look, className }: Pick<Props, 'look'> & { className: string }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const frame = outer.current
    const box = inner.current
    if (!frame || !box) return
    const { width, height, left, top } = frame.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    // Phone browsers float their controls over the page, so there the painting reaches the bottom of the screen itself.
    const phone = window.matchMedia('(pointer: coarse)').matches
    const vh = phone ? Math.max(window.innerHeight, window.screen.height) : window.innerHeight
    const middle = `translate3d(${vw / 2 - (left + width / 2)}px, ${vh / 2 - (top + height / 2)}px, 0)`
    // A little larger than the screen, so its rounded corners stay out of sight.
    const cover = Math.max((vw + 90) / width, (vh + 90) / height)

    const moves = [
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-out', fill: 'both' }),
      box.animate(
        [{ transform: `${middle} scale(${cover * 1.05})` }, { transform: `${middle} scale(${cover})` }],
        { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
      ),
      box.animate(
        [{ transform: `${middle} scale(${cover})` }, { transform: 'translate3d(0, 0, 0) scale(1)' }],
        { duration: 1250, delay: 850, easing: 'cubic-bezier(0.65, 0, 0.12, 1)', fill: 'forwards' },
      ),
    ]
    frame.style.zIndex = '20'
    const drop = () => {
      moves.forEach((m) => m.cancel())
      frame.style.removeProperty('z-index')
    }
    const timer = window.setTimeout(() => {
      box.style.opacity = '1'
      drop()
    }, 2160)
    return () => {
      window.clearTimeout(timer)
      drop()
    }
  }, [])

  return (
    <div ref={outer} className={`relative ${className}`}>
      <div ref={inner} style={{ opacity: 0 }}>
        <Painting look={look} />
      </div>
    </div>
  )
}
