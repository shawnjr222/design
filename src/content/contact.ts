export const CONTACT_EMAIL = 'hello@shawnjr.online'

/** Opens the visitor's mail app with a ready-to-send portfolio request. */
export const portfolioMailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  'Portfolio request',
)}&body=${encodeURIComponent(
  "Hi Shawn,\n\nI'd love to see your portfolio. A little about me and what I'm looking for:\n\n",
)}`

/** The same, for a private yoga session. */
export const privateSessionMailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  'Private yoga session',
)}&body=${encodeURIComponent(
  "Hi Shawn,\n\nI'd like to book a private session. A little about my practice and the days that work for me:\n\n",
)}`
