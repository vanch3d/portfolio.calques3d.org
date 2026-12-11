'use client'

/**
 * SiteNav — the root layout's placement wrapper for the site nav (ADR 030): the fixed bar
 * on `/`, the in-flow bar elsewhere. Keeps `nav#site-nav` and the nav-hidden / nav-visible
 * reveal contract on home.
 */

import { usePathname } from 'next/navigation'
import { navPlacementFor } from '@/lib/site-sections'
import { SiteNavBar } from './SiteNavBar'

type SiteNavProps = {
  id?: string
  /** Controls the reveal directly; undefined keeps it hero-linked. */
  revealed?: boolean
}

export function SiteNav({ id, revealed }: SiteNavProps) {
  const pathname = usePathname()
  return <SiteNavBar id={id} placement={navPlacementFor(pathname)} revealed={revealed} />
}
