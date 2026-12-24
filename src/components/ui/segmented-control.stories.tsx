import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import React, { useState } from 'react'
import { SegmentedControl } from './segmented-control'

type Billing = 'monthly' | 'yearly'

const OPTIONS: [{ value: Billing; label: string }, { value: Billing; label: string }] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

type BillingControlProps = {
  initialBilling?: Billing
  onValueChange?: (value: Billing) => void
}

const BillingControl: React.FC<BillingControlProps> = ({
  initialBilling = 'monthly',
  onValueChange,
}) => {
  const [billing, setBilling] = useState<Billing>(initialBilling)
  return (
    <SegmentedControl<Billing>
      label="Billing period"
      options={OPTIONS}
      value={billing}
      onValueChange={(next) => {
        setBilling(next)
        onValueChange?.(next)
      }}
    />
  )
}

const meta = {
  title: 'Atoms/SegmentedControl',
  component: BillingControl,
  parameters: { layout: 'centered' },
  args: {
    onValueChange: fn(),
  },
  argTypes: {
    onValueChange: { table: { disable: true } },
  },
} satisfies Meta<typeof BillingControl>

export default meta

type Story = StoryObj<typeof BillingControl>

/**
 * The active pill slides between the two segments instead of swapping in
 * place. Selection is announced through aria-pressed on each button.
 *
 * @summary two-option billing switch with a sliding active state
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const monthly = canvas.getByRole('button', { name: 'Monthly' })
    const yearly = canvas.getByRole('button', { name: 'Yearly' })
    const indicator = canvasElement.querySelector(
      '[role="group"] > span[aria-hidden="true"]',
    ) as HTMLElement

    await expect(monthly).toHaveAttribute('aria-pressed', 'true')
    await expect(yearly).toHaveAttribute('aria-pressed', 'false')
    // The pill starts under the first segment.
    await waitFor(
      () => {
        expect(indicator.getBoundingClientRect().x).toBeCloseTo(
          monthly.getBoundingClientRect().x,
          0,
        )
      },
      { timeout: 2000 },
    )

    await userEvent.click(yearly)

    await expect(yearly).toHaveAttribute('aria-pressed', 'true')
    await expect(monthly).toHaveAttribute('aria-pressed', 'false')
    await expect(args.onValueChange).toHaveBeenCalledWith('yearly')
    // The shared pill physically travels to the second segment (200ms slide)
    // rather than repainting a button. Asserting geometry, not just the
    // translate class: a class without an effective CSS rule moved nothing.
    await waitFor(
      () => {
        expect(indicator.getBoundingClientRect().x).toBeCloseTo(
          yearly.getBoundingClientRect().x,
          0,
        )
      },
      { timeout: 2000 },
    )
  },
}