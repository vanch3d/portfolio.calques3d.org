'use client'

/**
 * SiteNavBar — the site row of the app-wide nav (ADR 030), built from shared atoms.
 * Fixed and hidden until `nav-visible` is set (by HomepageScrollHandler, or by the
 * `revealed` prop); also slides in while focus is inside it. From md: name, five
 * section items. Below md: name and a Menu button opening a panel of 44px rows.
 * The current section carries aria-current and a heavy ink rule, never red.
 * Strings: SiteNav namespace.
 */

import { useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { NavItem } from '@/components/ui/NavItem'
import { MenuContent, MenuLinkItem, MenuRoot, MenuTrigger } from '@/components/ui/Menu'
import { isCurrentSection, SITE_SECTIONS } from '@/lib/site-sections'
import { cn } from '@/lib/utils'

type SiteNavBarProps = {
  id?: string
  /** true shows the bar. Otherwise it starts hidden and the hero scroll hook reveals it. */
  revealed?: boolean
}

export function SiteNavBar({ id, revealed }: SiteNavBarProps) {
  const t = useTranslations('SiteNav')
  const pathname = usePathname()
  const barRef = useRef<HTMLElement>(null)

  return (
    <nav
      ref={barRef}
      id={id}
      aria-label={t('aria_label')}
      className={cn(
        'fixed inset-x-0 top-0 z-nav flex h-nav items-center gap-md px-page', // frame
        'border-b-medium border-ink-ghost bg-ground', // rule
        revealed === true ? 'nav-visible' : 'nav-hidden nav-focus-reveal' // reveal
      )}
    >
      <NavItem
        href="/"
        variant="home"
        className="flex-1 opacity-0 transition-opacity delay-nav-name duration-nav-fade ease-linear md:flex-none md:whitespace-nowrap [.nav-visible_&]:opacity-100 [nav:focus-within_&]:opacity-100"
      >
        {t('name')}
      </NavItem>

      <span aria-hidden="true" className="hidden flex-1 border-t-ghost border-ink-ghost lg:block" />

      <ul className="ml-auto hidden list-none items-stretch gap-md md:flex lg:gap-dense">
        {SITE_SECTIONS.map((section) => (
          <li key={section.key}>
            <NavItem href={section.href} current={isCurrentSection(pathname, section.href)}>
              {t(`section_${section.key}`)}
            </NavItem>
          </li>
        ))}
      </ul>

      <MenuRoot>
        <MenuTrigger className="md:hidden">{t('menu')}</MenuTrigger>
        <MenuContent anchor={barRef} positionMethod="fixed">
          {SITE_SECTIONS.map((section) => (
            <MenuLinkItem
              key={section.key}
              href={section.href}
              current={isCurrentSection(pathname, section.href)}
              closeOnClick
            >
              {t(`section_${section.key}`)}
            </MenuLinkItem>
          ))}
        </MenuContent>
      </MenuRoot>
    </nav>
  )
}
