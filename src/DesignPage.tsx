import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { projects } from './content/projects'
import { ProjectMedia } from './ProjectMedia'
import { ArrowSlide } from './ArrowSlide'
import { WordReveal } from './WordReveal'
import { SiteFooter } from './SiteFooter'
import { ReadyReveal } from './ReadyReveal'
import { useReadyReveal } from './useReadyReveal'
import type { Project } from './content/projects'



const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

type Props = {
  ready: boolean
  hoveredId: number | null
  onHover: (id: number | null) => void
  onNavigate?: (path: string) => void
}

/** One work row: its text and media enter together, after the hero text. */
/**
 * Award bar along the bottom edge of a project's media. Teal and the W. mark are borrowed from Awwwards' own badge.
 * The media's rounded corners clip it. It sits inside the row's link, so it is a span acting as a link (nested anchors are invalid HTML).
 */
function AwardBar({ label, href }: { label: string; href: string }) {
  const open = () => window.open(href, '_blank', 'noopener,noreferrer')
  return (
    <span
      role="link"
      tabIndex={0}
      aria-label={`${label} (opens Awwwards)`}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        open()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          e.stopPropagation()
          open()
        }
      }}
      className="group absolute inset-x-0 bottom-0 z-10 flex cursor-pointer items-center justify-between gap-3 bg-[#5ABDB2] px-4 py-2.5 text-[11px] font-semibold uppercase leading-none tracking-[0.08em] text-[#0F3D38] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:px-5 sm:text-[12px]"
    >
      <span className="flex items-center gap-2">
        <svg aria-hidden="true" viewBox="13.5 16.4 27.5 16" className="h-[10px] w-[17px] shrink-0 overflow-visible fill-current">
          <path d="M35.481 16.926l-4.782 14.969h-3.266l-2.584-9.682-2.584 9.682h-3.268l-4.781-14.969h3.713l2.673 10.276 2.524-10.276h3.445l2.524 10.276 2.674-10.276zM37.979 27.083c1.426 0 2.495 1.068 2.495 2.495 0 1.425-1.069 2.495-2.495 2.495-1.425 0-2.495-1.07-2.495-2.495-.001-1.427 1.07-2.495 2.495-2.495" />
        </svg>
        <span className="underline decoration-transparent decoration-[1.5px] underline-offset-[5px] transition-[text-decoration-color] duration-200 group-hover:decoration-current group-focus-visible:decoration-current">
          {label}
        </span>
      </span>
      <ArrowSlide />
    </span>
  )
}

function AwardRibbon({ label, href }: { label: string; href: string }) {
  const open = () => window.open(href, '_blank', 'noopener,noreferrer')
  return (
    <div className="pointer-events-none absolute right-0 top-0 z-10 h-[150px] w-[150px] overflow-hidden">
      <span
        role="link"
        tabIndex={0}
        aria-label={`${label} (opens Awwwards)`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          open()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            open()
          }
        }}
        className="pointer-events-auto absolute right-[-52px] top-[45px] flex w-[220px] rotate-45 cursor-pointer items-center justify-center gap-1.5 bg-[#5ABDB2] py-[6px] text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-white shadow-[0_2px_6px_rgba(0,0,0,0.18)] transition-[filter] duration-200 hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        <svg aria-hidden="true" viewBox="13.5 16.4 27.5 16" className="h-[10px] w-[17px] shrink-0 overflow-visible fill-current">
          <path d="M35.481 16.926l-4.782 14.969h-3.266l-2.584-9.682-2.584 9.682h-3.268l-4.781-14.969h3.713l2.673 10.276 2.524-10.276h3.445l2.524 10.276 2.674-10.276zM37.979 27.083c1.426 0 2.495 1.068 2.495 2.495 0 1.425-1.069 2.495-2.495 2.495-1.425 0-2.495-1.07-2.495-2.495-.001-1.427 1.07-2.495 2.495-2.495" />
        </svg>
        {label}
      </span>
    </div>
  )
}

function ProjectRow({
  project,
  index,
  ready,
  dimmed,
  onEnter,
}: {
  project: Project
  index: number
  ready: boolean
  dimmed: boolean
  onEnter: () => void
}) {
  // A tiny threshold, so a row that only peeks into the first screen still animates in.
  const { ref, show, delay } = useReadyReveal<HTMLDivElement>(ready, 1.3 + index * 0.14, 0.02)
  return (
    <li
      onMouseEnter={onEnter}
      style={{ opacity: dimmed ? 0.4 : 1 }}
      className="transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 28 }}
        animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
        transition={{ duration: 1, ease, delay }}
        className="border-t border-[var(--line)]"
      >
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="grid grid-cols-1 items-center gap-6 py-7 sm:py-9 md:grid-cols-[minmax(0,1fr)_minmax(240px,42%)] md:gap-10"
        >
          <div className="min-w-0 order-2 md:order-1">
            <h2 className="mb-2 text-[clamp(1.35rem,3vw,1.85rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--ink)]">
              {project.title}
            </h2>
            <p className="mb-2 text-[14px] text-[var(--ink-soft)] sm:text-[15px]">{project.role}</p>
            <p className="max-w-[34rem] text-[14px] leading-relaxed text-[var(--muted)] sm:text-[15px]">
              {project.description}
            </p>
            <p className="mt-4 text-[13px] tabular-nums text-[var(--muted)]">{project.years}</p>
          </div>
          <div className="relative order-1 md:order-2 aspect-[16/10] overflow-hidden rounded-[1rem]">
            <ProjectMedia
              src={project.image}
              alt={project.alt}
              priority={project.id === 1}
              loop={project.loop}
              peek={index === 0}
              reveal={show}
              // Lands just behind its text on the first screen; no wait when scrolled to later.
              revealDelay={delay > 0 ? delay + 0.2 : 0}
              className="absolute inset-0 h-full w-full"
            />
            {project.badge && <AwardBar label={project.badge.label} href={project.badge.href} />}
          </div>
        </a>
      </motion.div>
    </li>
  )
}

export function DesignPage({ ready, hoveredId, onHover, onNavigate }: Props) {
  const [canHover, setCanHover] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanHover(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <>
      <section className="relative min-h-[46svh] sm:min-h-[56svh] lg:min-h-[62svh] flex flex-col justify-end page-pad-x pt-28 sm:pt-32 pb-10 sm:pb-14">
        <div className="mx-auto w-full max-w-[1120px]">
          <motion.p
            initial={{ opacity: 0, y: 36 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.08, ease }}
            className="mb-3 sm:mb-4 text-[clamp(1rem,2.8vw,1.2rem)] leading-[1.55] text-[var(--muted)]"
          >
            Based in San Francisco <span aria-hidden="true" className="ml-[0.3em]">🌁</span>
          </motion.p>

          <h1 className="max-w-[18ch] text-[clamp(2.1rem,7vw,5.25rem)] font-medium leading-[1.12] tracking-[-0.045em]">
            <WordReveal
              text="Shawn Jr designs with empathy and conviction"
              ready={ready}
              delay={0.18}
            />
          </h1>

          <div className="mt-4 sm:mt-5 max-w-[32rem]">
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.05, delay: 0.72, ease }}
              className="text-[clamp(1rem,2.8vw,1.2rem)] leading-[1.55] text-[var(--muted)]"
            >
              Currently leading design at{' '}
              <a
                href="https://www.gradientsports.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--line-strong)] underline-offset-[3px] text-[var(--muted)] transition-colors duration-300 hover:text-black hover:decoration-black"
              >
                Gradient Sports
              </a>
              .
            </motion.p>

          </div>

        </div>
      </section>

      <section id="work" className="page-pad-x pt-4 sm:pt-8 pb-12 sm:pb-16">
        <div className="mx-auto max-w-[1120px]">
          <ReadyReveal ready={ready} delay={1.15} y={14}>
            <p className="mb-6 sm:mb-8 text-[11px] sm:text-[12px] tracking-[0.2em] uppercase text-[var(--muted)]">
              Work experience
            </p>
          </ReadyReveal>

          <ul
            className="flex flex-col"
            onMouseLeave={() => {
              if (canHover) onHover(null)
            }}
          >
            {projects.map((project, index) => (
              <ProjectRow
                key={project.id}
                project={project}
                index={index}
                ready={ready}
                dimmed={canHover && hoveredId !== null && hoveredId !== project.id}
                onEnter={() => {
                  if (canHover) onHover(project.id)
                }}
              />
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter mode="design" onNavigate={onNavigate} />
    </>
  )
}
