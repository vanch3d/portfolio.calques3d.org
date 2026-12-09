/**
 * Popover — Base UI-backed non-modal disclosure panel.
 * PopoverContent portals to <body>, so it sits outside any page landmark.
 */

'use client'

import { Popover as BasePopover } from '@base-ui/react/popover'
import { cn } from '@/lib/utils'
import { boxedButtonClasses, labelTypeClasses } from './controlClasses'
import type { ComponentProps, ComponentPropsWithoutRef } from 'react'

// The sm spacing step (0.5rem); Base UI takes pixels.
const PANEL_GAP_PX = 8

type PopoverRootProps = ComponentPropsWithoutRef<typeof BasePopover.Root>

export function PopoverRoot(props: PopoverRootProps) {
  return <BasePopover.Root {...props} />
}

// Keeps `ref`: callers (the site nav) need the trigger element to return focus to it.
type PopoverTriggerProps = ComponentProps<typeof BasePopover.Trigger>

export function PopoverTrigger({ className, ...rest }: PopoverTriggerProps) {
  return <BasePopover.Trigger className={cn(boxedButtonClasses, className)} {...rest} />
}

type PopoverContentProps = ComponentPropsWithoutRef<typeof BasePopover.Popup> &
  Pick<
    ComponentPropsWithoutRef<typeof BasePopover.Positioner>,
    'anchor' | 'align' | 'side' | 'sideOffset' | 'positionMethod' | 'collisionPadding'
  >

export function PopoverContent({
  anchor,
  align = 'end',
  side = 'bottom',
  sideOffset = PANEL_GAP_PX,
  positionMethod,
  collisionPadding,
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
        collisionPadding={collisionPadding}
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
      className={cn(labelTypeClasses, 'text-ink-secondary not-italic', className)} // the h2 inherits the display italic
      {...rest}
    />
  )
}

type PopoverCloseProps = ComponentPropsWithoutRef<typeof BasePopover.Close>

export function PopoverClose({ className, ...rest }: PopoverCloseProps) {
  return <BasePopover.Close className={cn(boxedButtonClasses, className)} {...rest} />
}
