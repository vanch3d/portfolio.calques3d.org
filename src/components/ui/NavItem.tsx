/**
 * NavItem — a site-row navigation item sized to the 44px tap target.
 * `section` wraps NavLink (current state included); `home` is the display-italic
 * name that links to the root.
 */

import Link from 'next/link'
import { NavLink } from './NavLink'
import { cn } from '@/lib/utils'
import type { ComponentProps, ReactNode } from 'react'

type NavItemProps = {
  href: ComponentProps<typeof Link>['href']
  variant?: 'section' | 'home'
  current?: boolean
  className?: string
  children: ReactNode
}

export function NavItem({
  href,
  variant = 'section',
  current = false,
  className,
  children,
}: NavItemProps) {
  if (variant === 'home') {
    return (
      <Link
        href={href}
        aria-current={current ? 'page' : undefined}
        className={cn(
          'inline-flex min-h-tap items-center', // geometry
          'min-w-0 font-display text-body leading-headline text-ink italic', // type
          'transition-colors hover:text-ink-secondary', // hover
          className
        )}
      >
        {children}
      </Link>
    )
  }

  return (
    <NavLink
      href={href}
      current={current}
      className={cn('inline-flex min-h-tap items-center', className)}
    >
      {children}
    </NavLink>
  )
}
