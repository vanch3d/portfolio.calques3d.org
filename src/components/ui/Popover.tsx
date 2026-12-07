/**
 * Popover — Base UI-backed disclosure panel (non-modal by default).
 * PopoverTrigger is the boxed 44px trigger; PopoverContent portals, positions and
 * draws the panel: medium ink border with a heavy top rule, flat, no shadow.
 */

'use client'

import { Popover as BasePopover } from '@base-ui/react/popover'
import { cn } from '@/lib/utils'
import { triggerClasses } from './triggerClasses'
import type { ComponentPropsWithoutRef } from 'react'

type PopoverRootProps = ComponentPropsWithoutRef<typeof BasePopover.Root>

export function PopoverRoot(props: PopoverRootProps) {
  return <BasePopover.Root {...props} />
}

type PopoverTriggerProps = ComponentPropsWithoutRef<typeof BasePopover.Trigger>

export function PopoverTrigger({ className, ...rest }: PopoverTriggerProps) {
  return <BasePopover.Trigger className={cn(triggerClasses, className)} {...rest} />
}

type PopoverContentProps = ComponentPropsWithoutRef<typeof BasePopover.Popup> &
  Pick<
    ComponentPropsWithoutRef<typeof BasePopover.Positioner>,
    'anchor' | 'align' | 'side' | 'sideOffset' | 'positionMethod'
  >

export function PopoverContent({
  anchor,
  align = 'end',
  side = 'bottom',
  sideOffset = 8,
  positionMethod,
  className,
  ...rest
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        anchor={anchor}
        align={align}
        side={side}
        sideOffset={sideOffset}
        positionMethod={positionMethod}
        className="z-nav"
      >
        <BasePopover.Popup
          className={cn(
            'w-popover max-w-(--available-width) bg-ground', // box
            'border-t-heavy border-r-medium border-b-medium border-l-medium border-ink', // rules
            className
          )}
          {...rest}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

type PopoverTitleProps = ComponentPropsWithoutRef<typeof BasePopover.Title>

export function PopoverTitle({ className, ...rest }: PopoverTitleProps) {
  return (
    <BasePopover.Title
      className={cn('font-label text-label tracking-wide text-ink-secondary uppercase', className)}
      {...rest}
    />
  )
}

type PopoverCloseProps = ComponentPropsWithoutRef<typeof BasePopover.Close>

export function PopoverClose({ className, ...rest }: PopoverCloseProps) {
  return <BasePopover.Close className={cn(triggerClasses, className)} {...rest} />
}
