/**
 * Menu — Base UI-backed action/link menu (role="menu", roving focus, typeahead).
 * MenuContent draws a flat panel at least as wide as its anchor: ground, heavy ink
 * bottom rule. Rows are 44px with ghost dividers; the current link carries a heavy
 * ink bar at its leading edge, never red.
 * `--anchor-width` and `--available-height` are supplied by Base UI's positioner.
 */

'use client'

import Link from 'next/link'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { cn } from '@/lib/utils'
import { triggerClasses } from './triggerClasses'
import type { ComponentProps, ComponentPropsWithoutRef } from 'react'

const menuRowClasses = [
  'relative flex min-h-tap cursor-pointer items-center justify-between gap-md px-page', // geometry
  'border-t-ghost border-ink-ghost first:border-t-0', // divider
  'font-label text-label leading-label tracking-label text-ink-secondary uppercase tabular-nums', // type
  'data-[highlighted]:bg-ink-wash data-[highlighted]:text-ink', // highlighted (hover / arrow keys)
  'aria-[current=page]:text-ink', // current: ink
  'aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0 aria-[current=page]:before:w-line-heavy aria-[current=page]:before:bg-ink', // current: heavy bar
  'data-[disabled]:pointer-events-none data-[disabled]:text-ink-ghost', // disabled
]

type MenuRootProps = ComponentPropsWithoutRef<typeof BaseMenu.Root>

export function MenuRoot(props: MenuRootProps) {
  return <BaseMenu.Root {...props} />
}

type MenuTriggerProps = ComponentPropsWithoutRef<typeof BaseMenu.Trigger>

export function MenuTrigger({ className, ...rest }: MenuTriggerProps) {
  return <BaseMenu.Trigger className={cn(triggerClasses, className)} {...rest} />
}

type MenuContentProps = ComponentPropsWithoutRef<typeof BaseMenu.Popup> &
  Pick<
    ComponentPropsWithoutRef<typeof BaseMenu.Positioner>,
    'anchor' | 'align' | 'side' | 'sideOffset' | 'positionMethod'
  >

export function MenuContent({
  anchor,
  align = 'start',
  side = 'bottom',
  sideOffset = 0,
  positionMethod,
  className,
  ...rest
}: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        anchor={anchor}
        align={align}
        side={side}
        sideOffset={sideOffset}
        positionMethod={positionMethod}
        className="z-nav"
      >
        <BaseMenu.Popup
          className={cn(
            'min-w-(--anchor-width) bg-ground', // box
            'max-h-(--available-height) overflow-y-auto overscroll-contain', // never taller than the viewport
            'border-b-heavy border-ink', // rule
            className
          )}
          {...rest}
        />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

type MenuLinkItemProps = Omit<ComponentPropsWithoutRef<typeof BaseMenu.LinkItem>, 'render'> & {
  href: ComponentProps<typeof Link>['href']
  current?: boolean
}

export function MenuLinkItem({ href, current = false, className, ...rest }: MenuLinkItemProps) {
  return (
    <BaseMenu.LinkItem
      render={<Link href={href} />}
      aria-current={current ? 'page' : undefined}
      className={cn(menuRowClasses, className)}
      {...rest}
    />
  )
}

type MenuItemProps = ComponentPropsWithoutRef<typeof BaseMenu.Item>

export function MenuItem({ className, ...rest }: MenuItemProps) {
  return <BaseMenu.Item className={cn(menuRowClasses, className)} {...rest} />
}
