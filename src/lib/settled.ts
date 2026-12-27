let done: () => void = () => {}

/** Resolves once the text and painting are in. Heavy media waits for it, so nothing competes with the opening. */
export const settled = new Promise<void>((resolve) => {
  done = resolve
})

/** Starts the wait. Scrolling ends it early, because the videos are about to be needed. */
export function settleAfter(ms: number) {
  const finish = () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', finish)
    done()
  }
  const timer = window.setTimeout(finish, ms)
  window.addEventListener('scroll', finish, { passive: true })
}
