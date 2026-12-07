/**
 * NavItem — a site-row navigation item sized to the 44px tap target.
 * `section` wraps NavLink (current state included); `home` is the display-italic
 * name that links to the root.
 */

import Link from 'next/link'
import { cva, type VariantProps } from 'class-variance-authority'
import { NavLink } from './NavLink'
import { cn } from '@/lib/utils'
import type { ComponentProps, ReactNode } from 'react'

const navItemVariants = cva(['inline-flex min-h-tap items-center'], {
  variants: {
    variant: {
      section: [],
      home: [
        'min-w-0 font-display text-body leading-headline text-ink italic', // type
        'hover:text-ink-secondary', // hover
        'transition-colors', // motion
      ],
    },
  },
  defaultVariants: {
    variant: 'section',
  },
})

type NavItemProps = VariantProps<typeof navItemVariants> & {
  href: ComponentProps<typeof Link>['href']
  current?: boolean
  className?: string
  children: ReactNode
}

export function NavItem({ href, variant, current = false, className, children }: NavItemProps) {
  if (variant === 'home') {
    return (
      <Link
        href={href}
        aria-current={current ? 'page' : undefined}
        className={cn(navItemVariants({ variant }), className)}
      >
        {children}
      </Link>
    )
  }

  return (
    <NavLink href={href} current={current} className={cn(navItemVariants({ variant }), className)}>
      {children}
    </NavLink>
  )
}
