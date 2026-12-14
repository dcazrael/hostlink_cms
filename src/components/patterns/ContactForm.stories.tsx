import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { FormBlock } from '@/blocks/Form/Component'
import { ContactPanel } from './Patterns'

const meta: Meta = {
  title: 'Compositions/ContactForm',
  parameters: { layout: 'padded' },
}

export default meta

type Story = StoryObj

/**
 * Full contact panel with input fields and submit button.
 * Use for inquiry or consultation request sections.
 *
 * @summary inquiry contact form
 */
export const Default: Story = {
  render: () => <ContactPanel />,
}

export const PlannedListings: Story = {
  parameters: { nextjs: { appDirectory: true } },
  render: () => (
    <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-6">
      <FormBlock
        contactForm
        enableIntro={false}
        form={{
          id: 1,
          title: 'Contact',
          submitButtonLabel: '送信',
          createdAt: '2026-12-01',
          updatedAt: '2026-12-01',
          fields: [{ blockType: 'email', name: 'email', label: 'メールアドレス', required: true }],
        }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('spinbutton', { name: /運営予定の物件数/ })
    await expect(input).toBeRequired()
    await expect(input).toBeInvalid()
    await userEvent.type(input, '30')
    await expect(input).toBeValid()
  },
}
