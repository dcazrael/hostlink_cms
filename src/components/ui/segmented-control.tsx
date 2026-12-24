'use client'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/utilities/ui'

type Option<T extends string> = { value: T; label: string }

type SegmentedControlProps<T extends string> = {
  label: string
  options: readonly [Option<T>, Option<T>]
  value: T
  onValueChange: (value: T) => void
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="relative grid grid-cols-2 gap-1 rounded-full bg-background border-border border p-1"
    >
      {/* One shared pill slides between segments; per-button backgrounds would swap in place. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc(50%_-_0.375rem)] rounded-full bg-primary',
          'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out',
          value === options[1].value && 'translate-x-[calc(100%_+_0.25rem)]',
        )}
      />
      {options.map(({ value: period, label: text }) => (
        <button
          key={period}
          type="button"
          aria-pressed={value === period}
          onClick={() => onValueChange(period)}
          className={cn(
            buttonVariants({ variant: 'ghost' }),
            // Transition color only: buttonVariants' transition-all would
            // cross-fade hover backgrounds, leaving a trailing ghost beside
            // the sliding pill. Backgrounds snap; the pill carries the motion.
            'rounded-full text-sm tracking-normal normal-case transition-[color]',
            value === period &&
              'text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
