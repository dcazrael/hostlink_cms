import type { Meta, StoryObj } from '@storybook/nextjs-vite'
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
        plans: [
          { ...defaultPlans[0], price: 3000 },
          { ...defaultPlans[1], price: 18000 },
          defaultPlans[2],
        ],
      }}
    />
  ),
}
