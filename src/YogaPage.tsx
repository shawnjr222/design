import { useEffect, useState } from 'react'
import {
  warmUpcomingClasses,
  type YogaClass,
} from './lib/schedule'
import { Statement } from './Statement'
import { Painting } from './painting/Painting'
import { yogaStatement } from './content/story'
import { SiteFooter } from './SiteFooter'
import { ClassCalendar } from './ClassCalendar'
import { ReadyReveal } from './ReadyReveal'


type Props = {
  ready: boolean
  onNavigate?: (path: string) => void
}

export function YogaPage({ ready, onNavigate }: Props) {
  const [classes, setClasses] = useState<YogaClass[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const next = await warmUpcomingClasses(30)
        if (!cancelled) {
          setClasses(next)
          setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    void load()

    // Coming back to a tab that sat open pulls the schedule again (anything older than a minute is refetched).
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      void load()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return (
    <>
      <section className="page-pad-x pb-14 pt-28 sm:pb-20 sm:pt-36">
        <div className="mx-auto max-w-[1120px]">
          <Statement {...yogaStatement} ready={ready} />
          <ReadyReveal ready={ready} delay={0.6} y={36} amount={0.05} className="mt-9 sm:mt-12">
            <Painting look="yoga" />
          </ReadyReveal>
        </div>
      </section>

      <section id="schedule" className="page-pad-x pt-6 sm:pt-8 pb-12 sm:pb-16">
        <ReadyReveal ready={ready} delay={1.2} y={36} amount={0.04} className="mx-auto max-w-[1120px]">
          <h2 className="mb-3.5 text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.1] tracking-[-0.04em] sm:mb-4">Upcoming schedule</h2>

          {status === 'loading' && (
            <p className="text-[15px] text-[var(--muted)] py-8 border-t border-[var(--line)]">
              Loading classes…
            </p>
          )}

          {status === 'error' && (
            <p className="text-[15px] text-[var(--muted)] py-8 border-t border-[var(--line)]">
              Couldn’t load the schedule right now. Check Folk SF or Arise for
              the latest times.
            </p>
          )}

          {status === 'ready' && classes.length === 0 && (
            <p className="text-[15px] text-[var(--muted)] py-8 border-t border-[var(--line)]">
              No upcoming classes in the next 30 days.
            </p>
          )}

          {status === 'ready' && classes.length > 0 && <ClassCalendar classes={classes} />}
        </ReadyReveal>
      </section>

      <SiteFooter mode="yoga" onNavigate={onNavigate} />
    </>
  )
}
