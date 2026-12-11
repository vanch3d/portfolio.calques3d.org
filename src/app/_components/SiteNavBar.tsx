'use client'

/**
 * SiteNavBar — the site row of the app-wide nav (ADR 030), built from shared atoms.
 * `placement="fixed"` (home): fixed and hidden until the hero is scrolled past (`useNavRevealed`,
 * written by HomepageScrollHandler) or the `revealed` prop is set; also slides in while keyboard focus
 * (`:focus-visible`) is inside it. Its popovers close when it hides again.
 * `placement="inline"` (every other route): normal flow inside `page-wrap`, scrolls away,
 * always visible. From md: name and five section items. Below md: name and a Menu button
 * opening a non-modal Popover panel of 44px rows, then the Reading and Shortcuts sections. From md
 * the "···" trigger opens a popover with the same two sections (NavSettings).
 * The current section carries aria-current and a heavy ink rule, never red.
 * Strings: SiteNav namespace.
 */

import { useRef, useState } from 'react'
import type { ComponentProps, MouseEvent, RefObject } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { NavItem } from '@/components/ui/NavItem'
import { PopoverContent, PopoverRoot, PopoverTitle, PopoverTrigger } from '@/components/ui/Popover'
import { useNavRevealed } from '@/lib/nav-reveal'
import { isCurrentSection, SITE_SECTIONS } from '@/lib/site-sections'
import type { NavPlacement } from '@/lib/site-sections'
import { cn } from '@/lib/utils'
import { NavSettings } from './NavSettings'

type PanelActions = NonNullable<ComponentProps<typeof PopoverRoot>['actionsRef']>
type OpenChangeDetails = Parameters<
  NonNullable<ComponentProps<typeof PopoverRoot>['onOpenChange']>
>[1]

/** Closing a panel with Esc or a link puts focus back on its trigger; an outside press leaves it where it landed. */
function returnFocus(
  trigger: RefObject<HTMLButtonElement | null>,
  open: boolean,
  details: OpenChangeDetails
) {
  if (open || details.reason === 'outside-press') return
  requestAnimationFrame(() => trigger.current?.focus())
}

type SiteNavBarProps = {
  id?: string
  /** Fixed hero-revealed bar (default) or in-flow bar for inner pages. */
  placement?: NavPlacement
  /** Fixed placement only: true shows the bar. Otherwise it starts hidden and the hero scroll hook reveals it. */
  revealed?: boolean
}

export function SiteNavBar({ id, placement = 'fixed', revealed }: SiteNavBarProps) {
  const t = useTranslations('SiteNav')
  const pathname = usePathname()
  const panelActionsRef: PanelActions = useRef(null)
  const navRef = useRef<HTMLElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const readingTriggerRef = useRef<HTMLButtonElement>(null)
  const popoverActionsRef: PanelActions = useRef(null)
  const inline = placement === 'inline'
  // Home page: the bar shows once the hero is scrolled past; React owns that state, not a class toggled from outside.
  const scrolledPast = useNavRevealed()
  const shown = revealed === true || scrolledPast

  // The popovers are portalled out of the bar, so they close when the fixed bar hides (scroll back up).
  // Their open state is held here and reset on the shown -> hidden change, not while hidden: a keyboard
  // user can open one on the bar while it is only focus-revealed. No imperative close(), which would also
  // run returnFocus and put focus (so the bar) back on a trigger nobody is using.
  const [readingOpen, setReadingOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [wasShown, setWasShown] = useState(shown)
  if (wasShown !== shown) {
    setWasShown(shown)
    if (!shown && !inline) {
      setReadingOpen(false)
      setPanelOpen(false)
    }
  }

  function closePanelOnLink(event: MouseEvent<HTMLUListElement>) {
    if (event.target instanceof Element && event.target.closest('a'))
      panelActionsRef.current?.close()
  }

  const nav = (
    <nav
      ref={navRef}
      id={id}
      aria-label={t('aria_label')}
      className={cn(
        'flex items-center gap-md', // frame
        inline
          ? 'min-h-nav border-b-ghost border-ink-ghost py-xs' // in flow: ghost rule under the row
          : [
              'fixed inset-x-0 top-0 z-nav h-nav px-page', // pinned to the viewport
              'border-b-medium border-ink-ghost bg-ground', // rule
              shown ? 'nav-visible' : 'nav-hidden has-[:focus-visible]:[transform:translateY(0)]', // reveal; :focus-visible, not :focus-within, so a click-focused trigger cannot hold it up
            ]
      )}
    >
      <NavItem
        href="/"
        variant="home"
        className={cn(
          'flex-1 md:flex-none md:whitespace-nowrap',
          !inline &&
            'opacity-0 transition-opacity delay-nav-name duration-nav-fade ease-linear [.nav-visible_&]:opacity-100 [nav:has(:focus-visible)_&]:opacity-100'
        )}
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

      <PopoverRoot
        actionsRef={popoverActionsRef}
        open={readingOpen}
        onOpenChange={(open, details) => {
          setReadingOpen(open)
          returnFocus(readingTriggerRef, open, details)
        }}
      >
        <PopoverTrigger
          ref={readingTriggerRef}
          aria-label={t('more_label')}
          className="max-md:hidden"
        >
          <span aria-hidden="true">{t('more_glyph')}</span>
        </PopoverTrigger>
        <PopoverContent
          positionMethod={inline ? undefined : 'fixed'} // a fixed bar needs a fixed popup, or it rides the scroll first
          className="flex flex-col gap-sm p-md max-md:hidden"
        >
          {/* Desktop only: below md the Menu panel holds the same sections. The popup is named by its title. */}
          <PopoverTitle>{t('more_label')}</PopoverTitle>
          <NavSettings
            headingAs="h3"
            className="flex flex-col gap-md"
            onShowList={() => popoverActionsRef.current?.close()}
          />
        </PopoverContent>
      </PopoverRoot>

      <PopoverRoot
        actionsRef={panelActionsRef}
        open={panelOpen}
        onOpenChange={(open, details) => {
          setPanelOpen(open)
          returnFocus(triggerRef, open, details)
        }}
      >
        <PopoverTrigger ref={triggerRef} className="md:hidden">
          {t('menu')}
        </PopoverTrigger>
        <PopoverContent
          anchor={inline ? wrapRef : navRef}
          align="start"
          sideOffset={0}
          collisionPadding={0}
          positionMethod="fixed"
          aria-label={t('panel_label')}
          className={cn(
            'max-w-none min-w-(--anchor-width) md:hidden', // full width of the bar, phone only
            'max-h-(--available-height) overflow-y-auto overscroll-contain', // never taller than the viewport
            'border-x-0 border-t-0 border-b-heavy' // heavy bottom rule only
          )}
        >
          <ul
            aria-label={t('panel_sections_label')}
            className="list-none"
            onClick={closePanelOnLink}
          >
            {SITE_SECTIONS.map((section) => (
              <li
                key={section.key}
                className={cn(
                  'relative border-t-ghost border-ink-ghost first:border-t-0', // divider
                  'has-[[aria-current=page]]:before:absolute has-[[aria-current=page]]:before:inset-y-0 has-[[aria-current=page]]:before:left-0 has-[[aria-current=page]]:before:w-line-heavy has-[[aria-current=page]]:before:bg-ink' // current: heavy bar
                )}
              >
                <NavItem
                  href={section.href}
                  current={isCurrentSection(pathname, section.href)}
                  className="w-full px-page"
                >
                  {t(`section_${section.key}`)}
                </NavItem>
              </li>
            ))}
          </ul>
          <NavSettings
            headingAs="h2"
            sectionClassName="border-t-ghost border-ink-ghost px-page py-md"
            onShowList={() => panelActionsRef.current?.close()}
          />
        </PopoverContent>
      </PopoverRoot>
    </nav>
  )

  if (!inline) return nav

  return (
    <div ref={wrapRef}>
      <div className="page-wrap">{nav}</div>
    </div>
  )
}
