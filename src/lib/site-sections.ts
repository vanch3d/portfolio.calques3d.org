import type { Route } from 'next'

type SiteSection = {
  key: 'research' | 'engineering' | 'case_studies' | 'publications' | 'lab'
  href: Route
}

export const SITE_SECTIONS: readonly SiteSection[] = [
  { key: 'research', href: '/research' },
  { key: 'engineering', href: '/engineering' },
  { key: 'case_studies', href: '/case-studies' },
  { key: 'publications', href: '/publications' as Route },
  { key: 'lab', href: '/lab' },
]

export type NavPlacement = 'fixed' | 'inline'

/** The home route gets the fixed, hero-revealed bar; every other route (404 included) the in-flow bar. */
export function navPlacementFor(pathname: string | null): NavPlacement {
  return pathname === '/' ? 'fixed' : 'inline'
}

/** True when `pathname` is the section root or any route beneath it. */
export function isCurrentSection(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}
