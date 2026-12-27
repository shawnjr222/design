import { useEffect, useLayoutEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion'
import { DesignPage } from './DesignPage'
import { YogaPage } from './YogaPage'
import { NotFoundPage } from './NotFoundPage'
import { applyNotFoundSeo, applySeo, normalizePath, routeForPath } from './lib/seo'
import type { RouteKey } from './lib/seo'
import { preloadSiteAssets } from './lib/preload'
import { settleAfter } from './lib/settled'
import { CornerNav } from './CornerNav'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]
/** When the menu and words start to arrive: as the painting steps back into its frame (HeroPainting). */
const OPENING_MS = 1500

/** About used to be a page. Its old address, with ?for=yoga for the other side, opens the window over that page instead. */
function askedForAbout() {
  return normalizePath(window.location.pathname) === '/about/'
}

/** Current URL as a route key, or null when it matches no page (404). */
function currentRoute(): RouteKey | null {
  if (askedForAbout()) return new URLSearchParams(window.location.search).get('for') === 'yoga' ? '/yoga/' : '/'
  return routeForPath(window.location.pathname)
}

function App() {
  const reduceMotion = useReducedMotion() ?? false
  const [ready, setReady] = useState(reduceMotion)
  const [route, setRoute] = useState<RouteKey | null>(currentRoute)
  const [openAbout] = useState(askedForAbout)

  const navigate = (path: string) => {
    const next = routeForPath(path)
    if (next === route) {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
      return
    }
    window.history.pushState({}, '', path)
    setRoute(next)
    // The scroll back to the top happens once the old page has faded out (see onExitComplete),
    // so the new page's load-in plays at the top of the screen where it can be seen.
  }

  useEffect(() => {
    const onPop = () => setRoute(currentRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Keep title, description, canonical and structured data in step with the URL.
  useEffect(() => {
    if (route) applySeo(route)
    else applyNotFoundSeo()
    if (route && normalizePath(window.location.pathname) !== route) {
      window.history.replaceState({}, '', route)
    }
  }, [route])

  // The highlight color follows the page's painting (index.css).
  useEffect(() => {
    document.documentElement.dataset.page = route === '/yoga/' ? 'yoga' : 'design'
  }, [route])

  // The painting opens the page at once. The words wait for it, and for their typeface.
  useEffect(() => {
    if (ready) return
    let gone = false
    const opening = new Promise((resolve) => window.setTimeout(resolve, route ? OPENING_MS : 0))
    void Promise.all([preloadSiteAssets(), opening]).then(() => {
      if (!gone) setReady(true)
    })
    return () => {
      gone = true
    }
    // Only the first load has an opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The statement and painting take about a second and a half to arrive.
  useEffect(() => {
    if (ready) settleAfter(1600)
  }, [ready])

  // The opening plays at the top of the page, and the page holds still until the words start.
  useLayoutEffect(() => {
    if (ready) return
    const { scrollRestoration } = window.history
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.body.style.overflow = 'hidden'
    return () => {
      window.history.scrollRestoration = scrollRestoration
      document.body.style.overflow = ''
    }
  }, [ready])

  return (
    <>
      <div className="ambient" aria-hidden />
      <div className="noise" aria-hidden />

      <div className="relative z-10 min-h-screen text-[var(--ink)]">
        <CornerNav
          active={route === '/yoga/' ? 'yoga' : 'design'}
          ready={ready}
          openAbout={openAbout}
          onNavigate={navigate}
        />

        <AnimatePresence
          mode="wait"
          onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })}
        >
          <motion.div
            key={route ?? '404'}
            initial={ready ? { opacity: 0, y: 20 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease }}
          >
            {route === null ? (
              <NotFoundPage onNavigate={navigate} />
            ) : route === '/yoga/' ? (
              <YogaPage ready={ready} onNavigate={navigate} />
            ) : (
              <DesignPage ready={ready} onNavigate={navigate} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

    </>
  )
}

export default App
