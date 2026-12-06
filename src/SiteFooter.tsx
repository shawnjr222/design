import { yogaContent } from './content/yoga'
import { aboutReference } from './content/about'
import { portfolioMailto } from './content/contact'

type Mode = 'design' | 'yoga'
type FooterLink = { label: string; href: string; internal?: boolean; external?: boolean }

const LINKEDIN = 'https://www.linkedin.com/in/shawnjr/'

function columns(mode: Mode): { title: string; links: FooterLink[] }[] {
  if (mode === 'design') {
    return [
      {
        title: 'Featured in',
        links: aboutReference.featured
          .filter((f) => f.label !== 'Cofolios')
          .slice(0, 6)
          .map((f) => ({ label: f.label, href: f.href, external: true })),
      },
      {
        title: 'Portfolio',
        links: [{ label: 'Request', href: portfolioMailto }],
      },
      {
        title: 'Elsewhere',
        links: [{ label: 'LinkedIn', href: LINKEDIN, external: true }],
      },
    ]
  }
  return [
    {
      title: 'Current read',
      links: yogaContent.reading.map((t) => ({ label: t.label, href: t.href, external: true })),
    },
    {
      title: 'Guided by',
      links: yogaContent.teachers.map((t) => ({ label: t.label, href: t.href, external: true })),
    },
    {
      title: 'Elsewhere',
      links: [{ label: 'Instagram', href: yogaContent.instagram, external: true }],
    },
  ]
}

export function SiteFooter({
  mode,
  onNavigate,
  minimal = false,
}: {
  mode: Mode
  onNavigate?: (path: string) => void
  /** Just the line and the copyright row, with none of the link columns. */
  minimal?: boolean
}) {
  const cols = minimal ? [] : columns(mode)
  return (
    <footer className="page-pad-x pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className={`mx-auto max-w-[1120px] border-t border-[var(--line)] ${minimal ? 'pt-5 sm:pt-6' : 'pt-10 sm:pt-12'}`}>
        {/* One grid for the link columns and the copyright row. The three tracks size to their content and the
            spare width is shared equally between them, so the gaps match and the last column ends flush with the
            page margin. "Made with" sits in the last track, so its left edge lines up with the last column. */}
        {!minimal ? (
          <div className="grid grid-cols-[auto_auto_auto] items-start justify-between gap-x-4">
            {cols.map((col) => (
              <nav key={col.title} aria-label={col.title} className="min-w-0">
                <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] sm:text-[11px] sm:tracking-[0.2em]">
                  {col.title}
                </p>
                <ul className="flex flex-col gap-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        onClick={
                          link.internal && onNavigate
                            ? (e) => {
                                e.preventDefault()
                                onNavigate(link.href)
                              }
                            : undefined
                        }
                        className="text-[14px] leading-snug text-[var(--ink)] transition-opacity duration-300 hover:opacity-60 sm:text-[15px]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <p className="col-span-2 mt-14 whitespace-nowrap text-[13px] text-[var(--muted)] sm:mt-20">© 2026 Shawn Jr</p>
            <p className="mt-14 whitespace-nowrap text-[13px] text-[var(--muted)] sm:mt-20">Made with 🤎</p>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-x-4 text-[13px] text-[var(--muted)]">
            <p className="whitespace-nowrap">© 2026 Shawn Jr</p>
            <p className="whitespace-nowrap">Made with 🤎</p>
          </div>
        )}
      </div>
    </footer>
  )
}
