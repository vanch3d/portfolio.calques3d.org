/**
 * Breadcrumb — Client, needs i18n (useTranslations('Breadcrumb'))
 *
 * Generic breadcrumb trail: an ordered list of navigable crumbs followed by
 * the current page label (not a link). Owns only its own aria-label copy —
 * every crumb's label/href is page-specific data supplied by the caller.
 *
 * `embedded` is for the PageShell context row, which owns the margin and the
 * rule under the trail. `currentInk` draws the current crumb in ink instead of
 * the surface red, for a page whose own chrome carries the one red.
 */

'use client'

import { useTranslations } from 'next-intl'
import type { Route } from 'next'
import { NavLink } from '@/components/ui/NavLink'
import { cn } from '@/lib/utils'

export type BreadcrumbItem = {
  label: string
  href: Route
}

type BreadcrumbProps = {
  items: BreadcrumbItem[]
  current: string
  embedded?: boolean
  currentInk?: boolean
}

export function Breadcrumb({ items, current, embedded, currentInk }: BreadcrumbProps) {
  const t = useTranslations('Breadcrumb')

  return (
    <nav
      aria-label={t('aria_label')}
      data-testid="breadcrumb"
      className={cn(
        embedded
          ? 'flex min-h-tap min-w-0 flex-wrap items-center gap-x-sm' // in the context row
          : 'mb-lg flex items-baseline gap-sm border-b-ghost border-ink-ghost pb-lg'
      )}
    >
      {items.map((item) => (
        <span
          key={item.href.toString()}
          className={cn('flex gap-sm', embedded ? 'items-center' : 'items-baseline')}
        >
          <NavLink href={item.href}>{item.label}</NavLink>
          <span className="label text-ink-ghost" aria-hidden="true">
            /
          </span>
        </span>
      ))}
      <span
        className={cn(
          'label',
          embedded && 'wrap-anywhere',
          currentInk ? 'text-ink' : 'active-mark'
        )}
        aria-current="page"
        data-testid="breadcrumb-current"
      >
        {current}
      </span>
    </nav>
  )
}
