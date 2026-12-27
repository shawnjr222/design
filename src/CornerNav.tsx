import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AboutDialog } from './AboutDialog'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const PAGES = [
  { key: 'design', label: 'Design', href: '/' },
  { key: 'yoga', label: 'Yoga', href: '/yoga/' },
] as const

const pill =
  'glass-nav pointer-events-auto relative inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-2 rounded-full px-5 text-[14px] font-medium tracking-[-0.01em] text-[var(--ink)] sm:text-[15px]'

/** The page you are on in the top left, opening to the other one; About in the top right. Both sit on the column's edges. */
export function CornerNav({
  active,
  ready,
  openAbout = false,
  onNavigate,
}: {
  active: 'design' | 'yoga'
  ready: boolean
  /** Shows About as soon as the page is ready, for links to the old About page. */
  openAbout?: boolean
  onNavigate: (path: string) => void
}) {
  const reduceMotion = useReducedMotion() ?? false
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [about, setAbout] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (ready && openAbout) setAbout(true)
  }, [ready, openAbout])

  useEffect(() => {
    if (!menu) return
    const outside = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setMenu(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [menu])

  const onKeys = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && menu) {
      setMenu(false)
      trigger.current?.focus()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (!menu) return setMenu(true)
    const links = [...(nav.current?.querySelectorAll('a') ?? [])]
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    const step = e.key === 'ArrowDown' ? at + 1 : at < 0 ? links.length - 1 : at - 1 + links.length
    links[step % links.length]?.focus()
  }

  return (
    <header className="page-pad-x pointer-events-none fixed inset-x-0 top-0 z-50 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-5">
      <motion.div
        initial={{ opacity: 0, y: -22 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1, delay: 0.05, ease }}
        className="mx-auto flex max-w-[1120px] items-start justify-between"
      >
        <nav ref={nav} aria-label="Primary" className="relative" onKeyDown={onKeys}>
          <button
            ref={trigger}
            type="button"
            aria-expanded={menu}
            aria-controls="page-menu"
            aria-label={`${active === 'design' ? 'Design' : 'Yoga'}, change page`}
            data-scrolled={scrolled || undefined}
            onClick={() => setMenu((on) => !on)}
            className={pill}
          >
            {active === 'design' ? 'Design' : 'Yoga'}
            <svg
              viewBox="0 0 12 12"
              width="12"
              height="12"
              aria-hidden="true"
              className={`transition-transform duration-300 motion-reduce:transition-none ${menu ? 'rotate-180' : ''}`}
            >
              <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
          <AnimatePresence>
            {menu && (
              <motion.ul
                id="page-menu"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.16 } }}
                transition={{ duration: 0.32, ease }}
                className="pointer-events-auto absolute left-0 top-[calc(100%+0.5rem)] w-44 origin-top-left rounded-[1.25rem] bg-white p-1.5 shadow-[0_0_0_0.5px_rgba(17,17,16,0.1),0_18px_40px_-16px_rgba(17,17,16,0.3)]"
              >
                {PAGES.map((page) => {
                  const on = page.key === active
                  return (
                    <li key={page.key}>
                      <a
                        href={page.href}
                        aria-current={on ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault()
                          setMenu(false)
                          trigger.current?.focus({ preventScroll: true })
                          onNavigate(page.href)
                        }}
                        className="flex min-h-11 items-center justify-between rounded-[0.9rem] px-3.5 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-200 hover:bg-[var(--bg)] text-[var(--ink)]"
                      >
                        {page.label}
                        {on && (
                          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                            <path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                          </svg>
                        )}
                      </a>
                    </li>
                  )
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </nav>
        <button
          type="button"
          aria-haspopup="dialog"
          data-scrolled={scrolled || undefined}
          onClick={() => {
            setMenu(false)
            setAbout(true)
          }}
          className={pill}
        >
          About
        </button>
      </motion.div>
      <AboutDialog side={active} open={about} onClose={() => setAbout(false)} />
    </header>
  )
}
