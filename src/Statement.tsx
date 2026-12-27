import { WordReveal } from './WordReveal'

/** A page's opening: one bold line, then the reason in a lighter weight. */
export function Statement({ lead, rest, ready }: { lead: string; rest: string; ready: boolean }) {
  return (
    <h1 className="text-pretty text-[clamp(1.6rem,3.05vw,2.65rem)] leading-[1.22] tracking-[-0.035em]">
      <strong className="font-bold">
        <WordReveal text={lead} ready={ready} delay={0.1} />
      </strong>{' '}
      <WordReveal text={rest} ready={ready} delay={0.3} />
    </h1>
  )
}
