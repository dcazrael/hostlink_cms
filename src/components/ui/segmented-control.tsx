'use client'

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
      className="relative grid grid-cols-2 rounded-xl bg-secondary/10 p-1 text-sm font-bold"
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-secondary shadow-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out',
          value === options[1].value && 'translate-x-full',
        )}
      />
      {options.map(({ value: period, label: text }) => (
        <button
          key={period}
          type="button"
          aria-pressed={value === period}
          onClick={() => onValueChange(period)}
          className="relative min-h-10 min-w-24 px-3 cursor-pointer rounded-lg text-secondary/80 hover:text-secondary focus-visible:outline-2 focus-visible:outline-ring aria-pressed:text-secondary-foreground aria-pressed:hover:text-secondary-foreground"
        >
          {text}
        </button>
      ))}
    </div>
  )
}
