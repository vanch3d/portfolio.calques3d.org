import Link from 'next/link'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type NavLinkProps = {
  href: ComponentProps<typeof Link>['href']
  className?: string
  /** Marks the link as the current page: `aria-current="page"` and a heavy ink underline. */
  current?: boolean
  children: React.ReactNode
}

/**
 * NavLink — inline navigation link atom.
 *
 * Bakes in the full nav-link style contract:
 *   - label class (Space Mono, uppercase, ink-secondary)
 *   - nav-link utility (always-visible ghost underline, darkens on hover,
 *     heavy ink underline when aria-current="page")
 *   - hover:text-ink (text colour shift on hover)
 *   - transition-colors (smooth colour + underline colour animation)
 *
 * Use for: breadcrumbs, section nav, standalone "→" navigation links.
 * Do NOT use for block/tile links — those are styled directly with flex layouts.
 */
export function NavLink({ href, className, current = false, children }: NavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'label nav-link text-ink-secondary transition-colors hover:text-ink',
        className
      )}
    >
      {children}
    </Link>
  )
}
