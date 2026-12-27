import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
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
import { IntroName } from './IntroName'
import { CornerNav } from './CornerNav'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]
const INTRO_ANIM_MS = 900

/** About used to be a page. Its old address, with ?for=yoga for the other side, opens the window over that page instead. */
function askedForAbout() {
  return normalizePath(window.location.pathname) === '/about/'
}

/** Current URL as a route key, or null when it matches no page (404). */
function currentRoute(): RouteKey | null {
  if (askedForAbout()) return new URLSearchParams(window.location.search).get('for') === 'yoga' ? '/yoga/' : '/'
  return routeForPath(window.location.pathname)
}

function Intro({
  onComplete,
  reduceMotion,
}: {
  onComplete: () => void
  reduceMotion: boolean
}) {
  const [progress, setProgress] = useState(0)
  const [progressExact, setProgressExact] = useState(0)
  const [loading, setLoading] = useState(false)
  const assetsReady = useRef(false)
  const animReady = useRef(false)
  const choreoDone = useRef(false)
  const finished = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const tryFinish = () => {
    if (finished.current) return
    if (!assetsReady.current || !animReady.current || !choreoDone.current) return
    finished.current = true
    // Brief hold at 100%, then AnimatePresence runs the exit fade.
    window.setTimeout(() => onCompleteRef.current(), reduceMotion ? 0 : 80)
  }

  useEffect(() => {
    let cancelled = false

    preloadSiteAssets()
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return
        assetsReady.current = true
        if (reduceMotion) {
          animReady.current = true
          choreoDone.current = true
        }
        tryFinish()
      })

    // Never leave the loader stuck if something hangs.
    const failsafe = window.setTimeout(() => {
      if (cancelled) return
      assetsReady.current = true
      animReady.current = true
      choreoDone.current = true
      tryFinish()
    }, 4000)

    return () => {
      cancelled = true
      window.clearTimeout(failsafe)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion])

  useEffect(() => {
    if (reduceMotion) return

    const start = window.setTimeout(() => setLoading(true), 50)
    return () => window.clearTimeout(start)
  }, [reduceMotion])

  useEffect(() => {
    if (!loading || reduceMotion) return

    const controls = animate(0, 100, {
      duration: INTRO_ANIM_MS / 1000,
      ease: [0.45, 0.05, 0.55, 0.95],
      onUpdate: (value) => {
        setProgressExact(value)
        setProgress(Math.round(value))
      },
      onComplete: () => {
        animReady.current = true
        tryFinish()
      },
    })

    return () => {
      controls.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, reduceMotion])

  if (reduceMotion) return null

  const fill = Math.min(Math.max(progressExact, 0), 100)

  return (
    <motion.div
      key="intro"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--bg)] text-[var(--ink)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: {
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
    >
      <IntroName
        fill={fill}
        progress={progress}
        onDone={() => {
          choreoDone.current = true
          tryFinish()
        }}
      />
    </motion.div>
  )
}

function App() {
  const reduceMotion = useReducedMotion() ?? false
  const [introDone, setIntroDone] = useState(reduceMotion)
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

  useEffect(() => {
    if (!introDone) return
    // Start content fade-in partway through the intro's exit.
    const t = window.setTimeout(() => setReady(true), reduceMotion ? 0 : 180)
    return () => window.clearTimeout(t)
  }, [introDone, reduceMotion])

  // The statement and painting take about a second and a half to arrive.
  useEffect(() => {
    if (ready) settleAfter(1600)
  }, [ready])

  useEffect(() => {
    if (introDone) {
      document.body.style.overflow = ''
      return
    }
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [introDone])

  return (
    <>
      <div className="ambient" aria-hidden />
      <div className="noise" aria-hidden />

      <AnimatePresence>
        {!introDone && (
          <Intro
            key="intro"
            reduceMotion={reduceMotion}
            onComplete={() => setIntroDone(true)}
          />
        )}
      </AnimatePresence>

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
            initial={{ opacity: 0, y: 20 }}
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
