/**
 * SegmentedControl — two-or-more option single-choice control on Base UI RadioGroup/Radio.
 * Radio semantics (one tab stop, arrow keys move and select) fit a choice that applies
 * immediately; ToggleGroup would announce each option as a pressed button instead.
 * The chosen segment is filled ink; segments share one border at the seams.
 */

'use client'

import { useId } from 'react'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import { cn } from '@/lib/utils'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

type SegmentedControlOption = {
  value: string
  label: ReactNode
}

type SegmentedControlProps = Omit<
  ComponentPropsWithoutRef<typeof BaseRadioGroup>,
  'children' | 'aria-label' | 'aria-labelledby'
> & {
  label: ReactNode
  options: SegmentedControlOption[]
}

export function SegmentedControl({ label, options, className, ...rest }: SegmentedControlProps) {
  const labelId = useId()

  return (
    <div className="flex flex-col gap-xs">
      <span
        id={labelId}
        className="font-label text-label leading-label tracking-label text-ink-secondary uppercase"
      >
        {label}
      </span>
      <BaseRadioGroup aria-labelledby={labelId} className={cn('flex', className)} {...rest}>
        {options.map((option) => (
          <BaseRadio.Root
            key={option.value}
            value={option.value}
            className={cn(
              'flex min-h-tap flex-1 cursor-pointer items-center justify-center px-sm', // geometry
              'font-label text-label leading-label tracking-label text-ink uppercase', // type
              'border-medium border-ink-secondary bg-transparent transition-colors duration-150', // rest
              'not-first:-ml-line-medium', // shared seam
              'hover:relative hover:border-ink', // hover
              'data-[checked]:border-ink data-[checked]:bg-ink data-[checked]:text-ground', // selected
              'data-[disabled]:pointer-events-none data-[disabled]:border-ink-ghost data-[disabled]:text-ink-ghost', // disabled
              'data-[disabled]:data-[checked]:bg-ink-ghost data-[disabled]:data-[checked]:text-ground' // disabled + selected
            )}
          >
            {option.label}
          </BaseRadio.Root>
        ))}
      </BaseRadioGroup>
    </div>
  )
}
