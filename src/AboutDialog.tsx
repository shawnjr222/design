import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowSlide } from './ArrowSlide'
import { aboutBio, aboutTitle } from './content/about'
import { portfolioMailto, privateSessionMailto } from './content/contact'
import { yogaContent } from './content/yoga'

type Link = { label: string; href: string }

const SIDES: Record<'design' | 'yoga', { title: string; bio: ReactNode; columns: { label: string; links: Link[] }[] }> = {
  design: {
    title: aboutTitle,
    bio: aboutBio,
    columns: [
      { label: 'Portfolio', links: [{ label: 'Request portfolio', href: portfolioMailto }] },
      { label: 'Elsewhere', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/shawnjr/' }] },
    ],
  },
  yoga: {
    title: yogaContent.about.title,
    bio: yogaContent.about.bio.map((part) => {
      if (typeof part === 'string') return part
      if (part.title) return <cite key={part.text}>{part.text}</cite>
      return (
        <a key={part.text} href={part.href} target="_blank" rel="noopener noreferrer" className="group whitespace-nowrap border-b border-[var(--ink)] font-medium">
          {part.text}
          <span className="ml-1.5 inline-block align-[-0.1em]">
            <ArrowSlide />
          </span>
        </a>
      )
    }),
    columns: [
      { label: 'Teaching at', links: yogaContent.teaching.map((s) => ({ label: s.label, href: s.href })) },
      { label: 'Practice with me', links: [{ label: 'Book a private session', href: privateSessionMailto }] },
    ],
  },
}

/** About, over the page. Opens and closes the way the one on Coping With Capitalism does (styles in index.css). */
export function AboutDialog({ side, open, onClose }: { side: 'design' | 'yoga'; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const leaving = useRef(0)
  const s = SIDES[side]

  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    dialog.showModal()
    // Start on the window itself. Left alone, the browser picks the X and outlines it.
    dialog.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(leaving.current)
      leaving.current = 0
      dialog.classList.remove('closing')
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [open])

  // The card drops first, then the page clears behind it, then the dialog really closes.
  const leave = () => {
    if (leaving.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    ref.current?.classList.add('closing')
    leaving.current = window.setTimeout(onClose, 880)
  }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label="About Shawn Jr"
      className="about-dialog"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) leave()
      }}
    >
      <div className="about-card">
        <button
          type="button"
          aria-label="Close about"
          onClick={leave}
          className="group absolute right-4 top-4 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-[var(--ink)]"
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className="transition-opacity duration-200 group-hover:opacity-50">
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </svg>
        </button>
        <h2 className="about-label mb-4">About</h2>
        <p className="max-w-[34em] text-pretty text-[clamp(18px,2vw,24px)] leading-[1.35] tracking-[-0.02em]">
          <strong className="font-bold">{s.title}.</strong> {s.bio}
        </p>
        <div className="mt-8 grid gap-6 border-t border-[var(--line-strong)] pt-6 sm:grid-cols-2 sm:gap-8">
          {s.columns.map((column) => (
            <div key={column.label}>
              <h3 className="about-label mb-2.5">{column.label}</h3>
              <ul className="grid justify-items-start gap-2">
                {column.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="group inline-flex items-center gap-1.5 border-b border-[var(--ink)] text-[16px] font-medium leading-[1.4] tracking-[-0.01em]"
                    >
                      {l.label}
                      <ArrowSlide />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </dialog>
  )
}
