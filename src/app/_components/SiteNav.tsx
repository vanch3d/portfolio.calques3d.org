'use client'

/**
 * SiteNav — selects the nav implementation behind the `siteNav` flag (ADR 028, 030).
 * Off: LegacySiteNav, unchanged. On: SiteNavBar, built from shared atoms.
 * Both keep `nav#site-nav` and the nav-hidden / nav-visible reveal contract.
 */

import { isFlagEnabled } from '@/lib/flags'
import { LegacySiteNav } from './LegacySiteNav'
import { SiteNavBar } from './SiteNavBar'

type SiteNavProps = {
  id?: string
  /** Flag-on only: controls the reveal directly; undefined keeps it hero-linked. */
  revealed?: boolean
}

export function SiteNav({ id, revealed }: SiteNavProps) {
  if (isFlagEnabled('siteNav')) return <SiteNavBar id={id} revealed={revealed} />
  return <LegacySiteNav id={id} />
}
