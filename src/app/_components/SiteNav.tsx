'use client'

/**
 * SiteNav — the one flag-aware entry point for the site nav (ADR 028, 030).
 * Flag on: the root layout mounts it (`mount="layout"`); it picks the fixed bar on `/`
 * and the in-flow bar elsewhere. Flag off: the home page mounts LegacySiteNav
 * (`mount="page"`, the default) and the layout renders nothing.
 * Both keep `nav#site-nav` and the nav-hidden / nav-visible reveal contract on home.
 */

import { usePathname } from 'next/navigation'
import { isFlagEnabled } from '@/lib/flags'
import { navPlacementFor } from '@/lib/site-sections'
import { LegacySiteNav } from './LegacySiteNav'
import { SiteNavBar } from './SiteNavBar'

type SiteNavProps = {
  id?: string
  /** Where the caller mounts it: the root layout, or the home page (legacy bar only). */
  mount?: 'layout' | 'page'
  /** Flag-on only: controls the reveal directly; undefined keeps it hero-linked. */
  revealed?: boolean
}

export function SiteNav({ id, mount = 'page', revealed }: SiteNavProps) {
  const pathname = usePathname()

  if (!isFlagEnabled('siteNav')) {
    return mount === 'page' ? <LegacySiteNav id={id} /> : null
  }
  if (mount === 'page') return null
  return <SiteNavBar id={id} placement={navPlacementFor(pathname)} revealed={revealed} />
}
