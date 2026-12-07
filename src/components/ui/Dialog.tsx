/**
 * Dialog — Base UI-backed modal (focus trap, Esc, outside press, scroll lock, focus return).
 * Owns Dialog.* strings. From md up it is a centred box capped at max-w-dialog; below
 * md it is a full-height sheet that respects the bottom safe-area inset.
 */

'use client'

import { useRef } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { boxedButtonClasses } from './controlClasses'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

type DialogRootProps = ComponentPropsWithoutRef<typeof BaseDialog.Root>

export function DialogRoot({ onOpenChange, onOpenChangeComplete, ...rest }: DialogRootProps) {
  const openerRef = useRef<HTMLElement | null>(null)

  return (
    <BaseDialog.Root
      onOpenChange={(open, details) => {
        if (open && document.activeElement instanceof HTMLElement) {
          openerRef.current = document.activeElement
        }
        onOpenChange?.(open, details)
      }}
      onOpenChangeComplete={(open) => {
        if (!open) openerRef.current?.focus()
        onOpenChangeComplete?.(open)
      }}
      {...rest}
    />
  )
}

type DialogTriggerProps = ComponentPropsWithoutRef<typeof BaseDialog.Trigger>

export function DialogTrigger({ className, ...rest }: DialogTriggerProps) {
  return <BaseDialog.Trigger className={cn(boxedButtonClasses, className)} {...rest} />
}

type DialogContentProps = Omit<ComponentPropsWithoutRef<typeof BaseDialog.Popup>, 'title'> & {
  title: ReactNode
}

export function DialogContent({ title, className, children, ...rest }: DialogContentProps) {
  const t = useTranslations('Dialog')

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-overlay bg-ink-wash" />
      <BaseDialog.Viewport className="fixed inset-0 z-overlay flex items-stretch justify-center md:items-center md:p-md">
        <BaseDialog.Popup
          className={cn(
            'flex h-full w-full flex-col overflow-auto bg-ground pb-safe', // sheet below md
            'border-heavy border-x-0 border-b-0 border-ink', // sheet rules
            'md:border-x-heavy md:h-auto md:max-h-full md:max-w-dialog md:border-b-heavy md:pb-0', // dialog from md
            className
          )}
          {...rest}
        >
          <div className="flex items-center justify-between gap-md border-b-medium border-ink px-md py-sm">
            <BaseDialog.Title className="font-display text-title leading-headline font-normal text-ink italic">
              {title}
            </BaseDialog.Title>
            <BaseDialog.Close className={boxedButtonClasses}>{t('close')}</BaseDialog.Close>
          </div>
          <div className="flex-1 p-md">{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  )
}
