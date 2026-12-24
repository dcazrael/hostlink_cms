import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { PricingBlockComponent } from '@/blocks/Pricing/Component'
import { defaultPlans } from '@/blocks/Pricing/defaultPlans'

const meta: Meta = {
  title: 'Compositions/PricingCards',
  parameters: { layout: 'padded' },
}

export default meta

type Story = StoryObj

// Sample amounts for layout review only. CMS defaults contain no prices.
export const RealPlans: Story = {
  render: () => (
    <PricingBlockComponent
      block={{
        blockType: 'pricing',
        customFrom: 100,
        plans: [
          { ...defaultPlans[0], price: 3000 },
          { ...defaultPlans[1], price: 18000 },
          {
            planName: 'カスタムプラン',
            customPlan: true,
            contents: [{ text: '対応範囲のご相談' }],
            cta: defaultPlans[0].cta,
          },
        ],
      }}
    />
  ),
}

export const VolumeAndYearlyBilling: Story = {
  ...RealPlans,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const count = canvas.getByRole('textbox', { name: '運営予定の物件数' })
    await userEvent.type(count, '10')
    await expect(canvas.getByText('￥28,500')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /年払い/ }))
    await expect(canvas.getByText('￥313,500')).toBeVisible()
    await userEvent.clear(count)
    await userEvent.type(count, '100')
    await expect(canvas.getByRole('slider')).toHaveValue('100')
    await expect(canvas.getByText('￥3,003,000')).toBeVisible()
    await userEvent.clear(count)
    await userEvent.type(count, '101')
    await expect(canvas.getByText('おすすめ')).toBeVisible()
    await expect(canvas.queryByText('￥3,003,000')).not.toBeInTheDocument()
  },
}

export const StandardPlansOnly: Story = {
  render: () => (
    <PricingBlockComponent
      block={{
        blockType: 'pricing',
        customFrom: 100,
        plans: [
          { ...defaultPlans[0], price: 3000, recommended: true },
          { ...defaultPlans[1], price: 18000 },
        ],
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox'), '101')
    await expect(canvas.getByRole('textbox')).toHaveValue('100')
    await expect(canvas.getByText('￥273,000')).toBeVisible()
    await expect(canvas.getByText('人気')).toBeVisible()
    await expect(canvas.queryByText('おすすめ')).not.toBeInTheDocument()
  },
}
