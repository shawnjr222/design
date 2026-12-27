import { warmUpcomingClasses } from './schedule'

const SITE_FONTS = [
  { family: 'Aeonik', url: '/fonts/Aeonik-Regular.ttf', weight: '400' },
  { family: 'Aeonik', url: '/fonts/Aeonik-Medium.ttf', weight: '500' },
  { family: 'Aeonik', url: '/fonts/Aeonik-Bold.ttf', weight: '700' },
] as const

function withTimeout<T>(promise: Promise<T>, ms: number) {
  return new Promise<T | void>((resolve) => {
    const t = window.setTimeout(() => resolve(), ms)
    promise
      .then((value) => {
        window.clearTimeout(t)
        resolve(value)
      })
      .catch(() => {
        window.clearTimeout(t)
        resolve()
      })
  })
}

async function preloadFonts() {
  if (typeof FontFace === 'undefined' || !document.fonts) return

  await Promise.all(
    SITE_FONTS.map(async (font) => {
      try {
        const face = new FontFace(font.family, `url(${font.url})`, {
          weight: font.weight,
          style: 'normal',
          display: 'swap',
        })
        const loaded = await withTimeout(face.load(), 2500)
        if (loaded) document.fonts.add(loaded)
      } catch {
        // Still allow the intro to finish if a font fails.
      }
    }),
  )
}

/**
 * What the intro waits for: the fonts, and the class schedule for no longer than the name takes to draw.
 * Nothing heavy belongs here. Videos load as they come near the screen (ProjectMedia).
 */
export async function preloadSiteAssets() {
  await Promise.all([
    withTimeout(preloadFonts(), 2500),
    withTimeout(
      warmUpcomingClasses(30).then(() => undefined).catch(() => undefined),
      1000,
    ),
  ])
}
