import { aboutReference } from '../content/about'
import { portfolioMailto, privateSessionMailto } from '../content/contact'
import { yogaContent } from '../content/yoga'

export type Mode = 'design' | 'yoga'
export type FooterLink = { label: string; href: string }
type Side = { lead: FooterLink; groups: { title: string; links: FooterLink[] }[] }

/** Each page's footer: one main link, then the rest in two quiet columns. */
export const LINKS: Record<Mode, Side> = {
  design: {
    lead: { label: 'Request portfolio', href: portfolioMailto },
    groups: [
      { title: 'Featured in', links: aboutReference.featured.filter((f) => f.label !== 'Cofolios') },
      { title: 'Elsewhere', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/shawnjr/' }] },
    ],
  },
  yoga: {
    lead: { label: 'Instagram', href: yogaContent.instagram },
    groups: [
      { title: 'Practice with me', links: [{ label: 'Book a private session', href: privateSessionMailto }] },
      { title: 'Current read', links: yogaContent.reading },
    ],
  },
}
