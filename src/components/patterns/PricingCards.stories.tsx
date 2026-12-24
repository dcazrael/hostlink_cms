import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { PricingBlockComponent } from '@/blocks/Pricing/Component'
import { defaultPlans } from '@/blocks/Pricing/defaultPlans'
import type { PricingComponentBlock } from '@/payload-types'

const meta: Meta = {
  title: 'Compositions/PricingCards',
  parameters: { layout: 'padded' },
}

export default meta

type Story = StoryObj

// Sample amounts for layout review only. CMS defaults contain no prices.
const block: PricingComponentBlock = {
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
}

export const RealPlans: Story = {
  render: () => <PricingBlockComponent block={block} />,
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
    // The slider stops at its default maximum of 50; typed counts still go higher.
    await expect(canvas.getByRole('slider')).toHaveValue('50')
    await expect(canvas.getByText('￥3,003,000')).toBeVisible()
    await userEvent.clear(count)
    await userEvent.type(count, '101')
    await expect(canvas.getByText('おすすめ')).toBeVisible()
    await expect(canvas.queryByText('￥3,003,000')).not.toBeInTheDocument()
  },
}

export const SliderPastEstimateLimit: Story = {
  ...RealPlans,
  render: () => <PricingBlockComponent block={{ ...block, customFrom: 30, sliderMax: 50 }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const count = canvas.getByRole('textbox', { name: '運営予定の物件数' })
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>('.pricing-card'))
    const slots = () =>
      cards.map(({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) => [
        offsetLeft, offsetTop, offsetWidth, offsetHeight,
      ])
    const widths = () => cards.map((card) => card.getBoundingClientRect().width)
    const originalSlots = slots()
    const originalWidths = widths()

    await expect(canvas.getByRole('slider')).toHaveAttribute('max', '50')
    await expect(canvas.getByText('50+')).toBeVisible()
    await userEvent.type(count, '31')
    await expect(canvas.getByText('31件以上は個別にお見積もりします。')).toBeVisible()
    await expect(canvas.getAllByText('30物件までご利用可能')).toHaveLength(2)
    await expect(canvas.getAllByRole('link')).toHaveLength(1)
    await waitFor(() => {
      const [phone, messaging, custom] = widths()
      expect(phone).toBeCloseTo(originalWidths[0] * 0.95, 0)
      expect(messaging).toBeCloseTo(originalWidths[1] * 0.95, 0)
      expect(custom).toBeCloseTo(originalWidths[2] * 1.05, 0)
      expect(slots()).toEqual(originalSlots)
    })

    await userEvent.clear(count)
    await userEvent.type(count, '30')
    await expect(canvas.getAllByRole('link')).toHaveLength(3)
    await waitFor(() => {
      widths().forEach((width, index) => expect(width).toBeCloseTo(originalWidths[index], 0))
      expect(slots()).toEqual(originalSlots)
    })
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
