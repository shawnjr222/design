import { useEffect, useRef, useState } from 'react'
import type { FocusEvent } from 'react'
import { ArrowSlide } from '../ArrowSlide'
import { CAP, DIP, LETTERS, WIDTH } from './letters'
import { LINKS } from './links'
import type { FooterLink, Mode } from './links'
import { ease, useArrival } from './useArrival'

/** The deepest color of each page's painting, and a quiet tone for small text on it. */
const TONES = {
  design: { deep: '#1f3f56', quiet: '#b4c5cc' },
  yoga: { deep: '#1a4a3e', quiet: '#b5c9c0' },
}
const out = ({ href }: FooterLink) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/** The footer waits behind the page. The page lifts off it, and the letters stand up one by one. */
export function SiteFooter({ mode }: { mode: Mode }) {
  const tone = TONES[mode]
  const { lead, groups } = LINKS[mode]
  const foot = useRef<HTMLElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const name = useRef<SVGSVGElement>(null)
  /** Its height once measured, or null where the screen is shorter than the footer and it simply scrolls. */
  const [behind, setBehind] = useState<number | null>(null)

  useEffect(() => {
    const el = inner.current
    if (!el) return
    const fit = () => setBehind(el.offsetHeight <= window.innerHeight ? el.offsetHeight : null)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  // No bounce at the end of the page, on any device, so what is behind the footer never shows. Elsewhere it stays, for
  // pull to refresh.
  useEffect(() => {
    const el = foot.current
    if (!el) return
    const { style } = document.documentElement
    const io = new IntersectionObserver(
      ([e]) => {
        style.overscrollBehaviorY = e.isIntersecting ? 'none' : ''
      },
      { rootMargin: '0px 0px 100%' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      style.overscrollBehaviorY = ''
    }
  }, [])

  useArrival(foot, (p) => {
    if (!words.current || !name.current) return
    ;[...name.current.children].forEach((letter, i) => {
      const up = ease((p - 0.16 - i * 0.055) / 0.42)
      letter.setAttribute('transform', `translate(${LETTERS[i].x} ${((1 - up) * (CAP + 60)).toFixed(1)})`)
    })
    const read = ease((p - 0.5) / 0.45)
    words.current.style.opacity = String(read)
    words.current.style.transform = `translate3d(0, ${((1 - read) * 40).toFixed(2)}px, 0)`
  })

  // Tabbing to a link brings the whole footer into view, not just that line of it.
  const reveal = (e: FocusEvent) => {
    if (behind && e.target.matches(':focus-visible')) foot.current?.scrollIntoView({ block: 'end' })
  }

  // Only the words are pinned. iPhone Safari tints the strip under its controls to match any color pinned to the bottom of
  // the screen, seen or not, and never lets go of it. So the color scrolls with the footer, and the pinned part only
  // carries a piece that starts just below the screen, which fills that strip.
  return (
    <footer
      ref={foot}
      onFocus={reveal}
      className="relative text-[#f3f3f1] [&_:focus-visible]:!outline-white"
      style={{ height: behind ?? undefined, clipPath: 'inset(0 0 -100vh)', background: tone.deep }}
    >
      <div
        ref={inner}
        className={`page-pad-x inset-x-0 bottom-0 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-24 sm:pt-32 ${behind ? 'fixed' : 'relative'}`}
      >
        {behind && <div aria-hidden className="absolute inset-x-0 top-full h-40" style={{ background: tone.deep }} />}
        <div className="mx-auto max-w-[1120px]">
          <div ref={words} className="grid gap-x-6 gap-y-10 md:grid-cols-2">
            <a
              href={lead.href}
              {...out(lead)}
              className="group inline-flex items-center gap-2.5 self-start justify-self-start text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.1] tracking-[-0.04em]"
            >
              {lead.label}
              <span className="scale-125">
                <ArrowSlide />
              </span>
            </a>
            <div className="grid grid-cols-2 gap-x-6">
              {groups.map((g) => (
                <nav key={g.title} aria-label={g.title}>
                  <p className="mb-2.5 text-[12px] uppercase tracking-[0.14em]" style={{ color: tone.quiet }}>
                    {g.title}
                  </p>
                  <ul className="grid justify-items-start">
                    {g.links.map((l) => (
                      <li key={l.label}>
                        <a href={l.href} {...out(l)} className="inline-block py-1 text-[16px] leading-snug transition-opacity duration-300 hover:opacity-60">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
          <svg ref={name} viewBox={`0 ${-CAP} ${WIDTH} ${CAP + DIP}`} className="mb-6 mt-16 block w-full overflow-hidden sm:mb-8 sm:mt-24" fill="currentColor" aria-hidden>
            {LETTERS.map((l) => (
              <path key={l.char} transform={`translate(${l.x} 0)`} d={l.path} />
            ))}
          </svg>
          <div className="flex items-baseline justify-between gap-4 text-[13px]" style={{ color: tone.quiet }}>
            <p>© 2026 Shawn Jr</p>
            <p>Made with 🤍</p>
          </div>
        </div>
      </div>
      {/* The bottom edge of the page above, with rounded corners. */}
      <div className="absolute inset-x-0 -top-px h-8 overflow-hidden sm:h-11" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-24 rounded-b-[1.75rem] bg-[var(--bg)] sm:rounded-b-[2.5rem]" />
      </div>
    </footer>
  )
}
