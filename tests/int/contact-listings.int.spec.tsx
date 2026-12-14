import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FormBlock } from '@/blocks/Form/Component'
import type { Form } from '@/payload-types'

const location = vi.hoisted(() => ({ path: '/', query: '' }))
vi.mock('next/navigation', () => ({
  usePathname: () => location.path,
  useSearchParams: () => new URLSearchParams(location.query),
  useRouter: () => ({ push: vi.fn<(url: string) => void>() }),
}))

const form: Form = {
  id: 1,
  title: 'Inquiry',
  submitButtonLabel: '送信',
  fields: [{ blockType: 'text', name: 'userName', label: 'Name' }],
  createdAt: '2026-12-01',
  updatedAt: '2026-12-01',
}

afterEach(() => {
  cleanup()
  location.path = '/'
  location.query = ''
  vi.unstubAllGlobals()
})

describe('Contact listings', () => {
  it('requires the planned count even without a pricing link', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
    vi.stubGlobal('fetch', fetch)
    render(<FormBlock contactForm form={form} enableIntro={false} />)
    const input = screen.getByRole('spinbutton') as HTMLInputElement
    expect(input.required).toBe(true)
    expect(input.value).toBe('')
    for (const value of ['', '0', '-2', '2.5']) {
      fireEvent.change(input, { target: { value } })
      expect(input.checkValidity()).toBe(false)
      fireEvent.submit(input.form!)
      expect(await screen.findByRole('alert')).toBeTruthy()
    }
    expect(fetch).not.toHaveBeenCalled()
  })

  it('handles an in-page CTA, allows edits, and sends plan, billing and count once', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{}'))
    vi.stubGlobal('fetch', fetch)
    const element = () => <FormBlock contactForm form={form} enableIntro={false} />
    const view = render(element())
    location.query = 'listings=110&plan=Custom&billing=yearly'
    view.rerender(element())
    const input = screen.getByRole('spinbutton') as HTMLInputElement
    expect(input.value).toBe('110')
    fireEvent.change(input, { target: { value: '120' } })
    fireEvent.click(screen.getByRole('button', { name: '送信' }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
    const { submissionData } = JSON.parse(String(fetch.mock.calls[0][1]?.body))
    const answers = submissionData.filter(
      (item: { field: string }) => !item.field.startsWith('spam_'),
    )
    expect(answers).toHaveLength(4)
    expect(answers).toEqual(
      expect.arrayContaining([
        { field: 'userName', value: '' },
        { field: 'listings', value: '120' },
        { field: 'plan', value: 'Custom' },
        { field: 'billing', value: 'yearly' },
      ]),
    )
  })

  it('supports the generic block on /en/contact and ignores malformed prefills', () => {
    location.path = '/en/contact'
    location.query = 'listings=-1'
    render(
      <FormBlock
        form={{ ...form, fields: [{ blockType: 'number', name: 'listings' }] }}
        enableIntro={false}
      />,
    )
    expect(
      (screen.getByRole('spinbutton', { name: /Planned listings/ }) as HTMLInputElement).value,
    ).toBe('')
  })

  it('leaves unrelated forms alone', () => {
    location.query = 'listings=5'
    render(<FormBlock form={form} enableIntro={false} />)
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })
})
