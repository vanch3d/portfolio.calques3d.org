/**
 * Class fragments shared by the boxed controls (triggers, Switch, SegmentedControl, Menu rows).
 * Composed through cn(), so the output class sets of each atom are the union of its fragments.
 */

import { cn } from '@/lib/utils'

export const labelTypeClasses = 'font-label text-label leading-label tracking-label uppercase'

export const restBorderClasses =
  'border-medium border-ink-secondary bg-transparent transition-colors duration-150'

export const checkedFillClasses = 'data-[checked]:border-ink data-[checked]:bg-ink'

export const disabledBorderClasses =
  'data-[disabled]:pointer-events-none data-[disabled]:border-ink-ghost'

export const disabledCheckedFillClasses = 'data-[disabled]:data-[checked]:bg-ink-ghost'

export const boxedButtonClasses = cn(
  'inline-flex min-h-tap min-w-tap cursor-pointer items-center justify-center gap-sm px-md', // geometry
  labelTypeClasses,
  'text-ink tabular-nums', // colour
  restBorderClasses,
  'hover:border-ink', // hover
  'data-[popup-open]:border-ink data-[popup-open]:bg-ink data-[popup-open]:text-ground', // open
  disabledBorderClasses,
  'data-[disabled]:text-ink-ghost' // disabled
)
