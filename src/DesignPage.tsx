import { ProjectMedia } from './ProjectMedia'
import { ReadyReveal } from './ReadyReveal'
import { Painting } from './painting/Painting'
import { SiteFooter } from './SiteFooter'
import { Statement } from './Statement'
import { designStatement } from './content/story'
import { projects } from './content/projects'
import type { Project } from './content/projects'

const byId = (id: number) => projects.find((p) => p.id === id)!
const ROLES = [1, 3, 5, 6, 7].map(byId)
const PROJECTS = [8, 4].map(byId)

function Card({ project, ready }: { project: Project; ready: boolean }) {
  return (
    <li>
      <ReadyReveal ready={ready} amount={0.05}>
        <a href={project.url} target="_blank" rel="noopener noreferrer" className="group block">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-[var(--bg-elevated)]">
            <ProjectMedia src={project.image} alt={project.alt} loop={project.loop} className="absolute inset-0 h-full w-full" />
          </div>
          <div className="mt-5 flex items-baseline justify-between gap-6">
            <h3 className="text-[clamp(1.35rem,2.2vw,1.7rem)] font-medium leading-[1.15] tracking-[-0.035em]">{project.title}</h3>
            <p className="shrink-0 text-[14px] tabular-nums text-[var(--muted)]">{project.years.replace('–', ' – ')}</p>
          </div>
          <p className="mt-1.5 text-[15px] text-[var(--ink-soft)]">{project.role}</p>
          <p className="mt-2 max-w-[32rem] text-[15px] leading-[1.55] text-[var(--muted)]">{project.description}</p>
        </a>
      </ReadyReveal>
    </li>
  )
}

function Cards({ title, items, ready }: { title: string; items: Project[]; ready: boolean }) {
  return (
    <section aria-label={title} className="page-pad-x pb-20 sm:pb-28">
      <div className="mx-auto max-w-[1120px]">
        <ReadyReveal ready={ready} y={14}>
          <h2 className="mb-7 text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.1] tracking-[-0.04em] sm:mb-9">{title}</h2>
        </ReadyReveal>
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 md:gap-y-16">
          {items.map((p) => (
            <Card key={p.id} project={p} ready={ready} />
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Design only: what I use design for, a painting to play with, then roles and projects as matching cards. */
export function DesignPage({ ready, onNavigate }: { ready: boolean; onNavigate: (path: string) => void }) {
  return (
    <>
      <section className="page-pad-x pb-9 pt-28 sm:pb-12 sm:pt-36">
        <div className="mx-auto max-w-[1120px]">
          <Statement {...designStatement} ready={ready} />
        </div>
      </section>
      <section className="page-pad-x pb-20 sm:pb-28">
        <ReadyReveal ready={ready} delay={0.5} y={36} amount={0.05} className="mx-auto max-w-[1120px]">
          <Painting look="design" />
        </ReadyReveal>
      </section>
      <Cards title="Roles" items={ROLES} ready={ready} />
      <Cards title="Projects" items={PROJECTS} ready={ready} />
      <SiteFooter mode="design" onNavigate={onNavigate} />
    </>
  )
}
