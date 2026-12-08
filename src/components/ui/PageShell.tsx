/**
 * PageShell — Server-safe, no i18n strings of its own
 *
 * The one page frame for every route except the homepage: a single `page-wrap`
 * container with the landmarks every page must carry — <header> (the
 * Breadcrumb, plus the page's `localControls`), <main id="main-content"> (the
 * SkipNav target) and <footer>.
 *
 * With the `siteNav` flag on (ADR 030) the site nav above supplies the way home,
 * so the header becomes the context row: the breadcrumb on the left without its
 * leading "/" crumb, the page's local controls on the right, one ruled band.
 * It is rendered here on the server, so it exists with JavaScript off. With the
 * flag off the header is unchanged: breadcrumb, then the controls under it.
 *
 * The footer is a structural landmark. It renders empty unless the page has
 * something that obviously belongs at the bottom (e.g. the project page's
 * prev/next navigation).
 */

import type { ReactNode } from 'react'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { MAIN_CONTENT_ID } from '@/components/ui/main-content-id'
import { isFlagEnabled } from '@/lib/flags'
import { cn } from '@/lib/utils'

type PageShellProps = {
  breadcrumb: { items: BreadcrumbItem[]; current: string }
  /** Page-local links or controls (e.g. a section nav): right of the breadcrumb, or under it on a phone. */
  localControls?: ReactNode
  /** Render the current crumb in ink, for a page whose own chrome carries the one red. Context row only. */
  currentCrumbInk?: boolean
  /** Context row on or off. Defaults to the `siteNav` flag, which is fixed at build time; specs pass it. */
  contextRow?: boolean
  /** Bottom-of-page content. The <footer> landmark renders either way. */
  footer?: ReactNode
  className?: string
  children: ReactNode
}

const HOME_HREF = '/'

/** ADR 030: only a leading crumb that points home is dropped; the site nav's name link is the way home. */
function withoutLeadingHomeCrumb(items: BreadcrumbItem[]): BreadcrumbItem[] {
  return items[0]?.href === HOME_HREF ? items.slice(1) : items
}

export function PageShell({
  breadcrumb,
  localControls,
  currentCrumbInk,
  contextRow = isFlagEnabled('siteNav'),
  footer,
  className,
  children,
}: PageShellProps) {
  return (
    <div
      className={cn(
        'page-wrap flex min-h-screen flex-col bg-ground py-xl text-ink',
        contextRow && 'pt-md', // the site row above already frames the top
        className
      )}
    >
      <header>
        {contextRow ? (
          <div className="mb-lg flex flex-wrap items-center justify-between gap-x-lg border-b-medium border-ink-ghost">
            <Breadcrumb
              embedded
              // The name in the site row is the home link: a leading "/" crumb would repeat it.
              items={withoutLeadingHomeCrumb(breadcrumb.items)}
              current={breadcrumb.current}
              currentInk={currentCrumbInk}
            />
            {localControls ? (
              // The controls carry their own stacked-layout margin; the row owns the spacing here.
              <div className="min-w-0 *:mb-0! max-md:basis-full max-md:border-t-ghost max-md:border-ink-ghost">
                {localControls}
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <Breadcrumb items={breadcrumb.items} current={breadcrumb.current} />
            {localControls}
          </>
        )}
      </header>
      <main id={MAIN_CONTENT_ID} className="flex-1">
        {children}
      </main>
      <footer>{footer}</footer>
    </div>
  )
}
