/**
 * Dialog — Base UI-backed modal. Owns Dialog.* strings.
 * Below md it is a dvh-high sheet padded by the top and bottom safe-area insets.
 */

'use client'

import { useEffect, useRef } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { boxedButtonClasses } from './controlClasses'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

type DialogRootProps = ComponentPropsWithoutRef<typeof BaseDialog.Root>

export function DialogRoot({ onOpenChangeComplete, ...rest }: DialogRootProps) {
  const openerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    function track(event: FocusEvent) {
      const target = event.target
      if (target instanceof HTMLElement && !target.closest('[role="dialog"]')) {
        openerRef.current = target
      }
    }
    document.addEventListener('focusin', track)
    return () => document.removeEventListener('focusin', track)
  }, [])

  return (
    <BaseDialog.Root
      onOpenChangeComplete={(open) => {
        if (!open && openerRef.current?.isConnected) openerRef.current.focus()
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
            'flex h-dvh w-full flex-col overflow-auto bg-ground pt-safe pb-safe', // sheet below md
            'border-heavy border-x-0 border-b-0 border-ink', // sheet rules
            'md:border-x-heavy md:h-auto md:max-h-full md:max-w-dialog md:border-b-heavy md:pt-0 md:pb-0', // dialog from md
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
