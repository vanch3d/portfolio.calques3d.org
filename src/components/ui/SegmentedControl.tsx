/**
 * SegmentedControl — single-choice control on Base UI RadioGroup/Radio.
 * Segments overlap by one border width at the seams.
 */

'use client'

import { useId } from 'react'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import { cn } from '@/lib/utils'
import {
  checkedFillClasses,
  disabledBorderClasses,
  disabledCheckedFillClasses,
  labelTypeClasses,
  restBorderClasses,
} from './controlClasses'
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
      <span id={labelId} className={cn(labelTypeClasses, 'text-ink-secondary')}>
        {label}
      </span>
      <BaseRadioGroup aria-labelledby={labelId} className={cn('flex', className)} {...rest}>
        {options.map((option) => (
          <BaseRadio.Root
            key={option.value}
            value={option.value}
            className={cn(
              'flex min-h-tap flex-1 cursor-pointer items-center justify-center px-sm', // geometry
              labelTypeClasses,
              'text-ink', // colour
              restBorderClasses,
              'not-first:-ml-line-medium', // shared seam
              'hover:relative hover:border-ink', // hover
              'focus-visible:relative', // focus ring stays above the neighbours' seam borders
              checkedFillClasses,
              'data-[checked]:text-ground', // selected
              disabledBorderClasses,
              'data-[disabled]:text-ink-ghost', // disabled
              disabledCheckedFillClasses,
              'data-[disabled]:data-[checked]:text-ground' // disabled + selected
            )}
          >
            {option.label}
          </BaseRadio.Root>
        ))}
      </BaseRadioGroup>
    </div>
  )
}
