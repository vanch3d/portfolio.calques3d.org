/**
 * Switch — Base UI-backed on/off atom (role="switch", hidden input) with a labelled row.
 * Owns Switch.* strings for the On/Off readout. The track fills ink when on; the thumb
 * sits at the leading edge when off and the trailing edge when on.
 */

'use client'

import { useId } from 'react'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

type SwitchProps = Omit<ComponentPropsWithoutRef<typeof BaseSwitch.Root>, 'children'> & {
  label: ReactNode
}

export function Switch({ label, className, ...rest }: SwitchProps) {
  const t = useTranslations('Switch')
  const labelId = useId()

  return (
    <label className="group flex min-h-tap w-full cursor-pointer items-center justify-between gap-md has-[[data-disabled]]:cursor-not-allowed">
      <span
        id={labelId}
        className="font-label text-label leading-label tracking-label text-ink uppercase group-has-[[data-disabled]]:text-ink-ghost"
      >
        {label}
      </span>
      <span className="flex flex-none items-center gap-sm">
        <BaseSwitch.Root
          aria-labelledby={labelId}
          className={cn(
            'flex h-switch-h w-switch-w shrink-0 items-center p-2xs', // geometry
            'border-medium border-ink-secondary bg-transparent transition-colors duration-150', // rest
            'group-hover:border-ink', // hover
            'data-[checked]:border-ink data-[checked]:bg-ink', // on
            'data-[disabled]:pointer-events-none data-[disabled]:border-ink-ghost', // disabled
            'data-[disabled]:data-[checked]:bg-ink-ghost', // disabled + on
            className
          )}
          {...rest}
        >
          <BaseSwitch.Thumb className="h-full w-1/2 bg-ink-secondary data-[checked]:ml-auto data-[checked]:bg-ground data-[disabled]:bg-ink-ghost data-[disabled]:data-[checked]:bg-ground" />
        </BaseSwitch.Root>
        <span
          aria-hidden="true"
          className="min-w-lg font-label text-label leading-label tracking-label text-ink uppercase group-has-[[data-disabled]]:text-ink-ghost"
        >
          <span className="group-has-[[data-checked]]:hidden">{t('off')}</span>
          <span className="hidden group-has-[[data-checked]]:inline">{t('on')}</span>
        </span>
      </span>
    </label>
  )
}
