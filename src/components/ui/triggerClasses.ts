/**
 * Shared look of the boxed 44px triggers (PopoverTrigger, MenuTrigger, DialogTrigger,
 * DialogClose). The open state reads as selected: filled ink with ground text.
 */
export const triggerClasses = [
  'inline-flex min-h-tap min-w-tap cursor-pointer items-center justify-center gap-sm px-md', // geometry
  'font-label text-label leading-label tracking-label text-ink uppercase tabular-nums', // type
  'border-medium border-ink-secondary bg-transparent transition-colors duration-150', // rest
  'hover:border-ink', // hover
  'data-[popup-open]:border-ink data-[popup-open]:bg-ink data-[popup-open]:text-ground', // open
  'data-[disabled]:pointer-events-none data-[disabled]:border-ink-ghost data-[disabled]:text-ink-ghost', // disabled
]
