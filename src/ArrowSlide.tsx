/** An up-right arrow that slides out toward the corner on hover while a fresh one glides in behind it.
 * Plays once, on hover-in only. Needs a `group` ancestor; motion lives in index.css (.arrow-slide). */
export function ArrowSlide() {
  const icon = (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden className="block">
      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  return (
    <span aria-hidden className="arrow-slide relative block h-4 w-4 shrink-0 overflow-hidden">
      <span className="arrow-out">{icon}</span>
      <span className="arrow-in">{icon}</span>
    </span>
  )
}
