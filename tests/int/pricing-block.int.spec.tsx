import * as React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { PricingComponentBlock } from '@/payload-types'
import { PricingBlockComponent } from '@/blocks/Pricing/Component'
import { defaultPlans } from '@/blocks/Pricing/defaultPlans'

afterEach(() => {
  cleanup()
})

const customPlan = {
  ...defaultPlans[0],
  planName: 'カスタムプラン',
  customPlan: true,
}

const block: PricingComponentBlock = {
  blockType: 'pricing',
  customFrom: 100,
  plans: [
    {
      planName: '24時間電話対応プラン',
      planSub: '24時間電話対応をサポートします。',
      price: 3000,
      stylePreset: 'style4',
      contents: [{ text: '24時間電話対応（近隣含む）' }],
      cta: {
        label: '見積り相談する',
        variant: 'primary',
        icon: 'arrowRight',
        withIcon: true,
        type: 'external',
        url: '/contact',
      },
    },
  ],
}

describe('PricingBlockComponent CTA adapter', () => {
  it('renders the CTA from the homepageLink-shaped payload data', () => {
    const { container } = render(<PricingBlockComponent block={block} />)

    const cta = container.querySelector('.pricing-card__cta')
    expect(cta).not.toBeNull()
    expect(screen.getByText('見積り相談する')).toBeTruthy()
    expect(cta?.getAttribute('href')).toContain('/contact')
    expect(cta?.getAttribute('href')).toContain(
      'plan=24%E6%99%82%E9%96%93%E9%9B%BB%E8%A9%B1%E5%AF%BE%E5%BF%9C%E3%83%97%E3%83%A9%E3%83%B3',
    )
  })
})

describe('Pricing plan options', () => {
  it('shows monthly amounts alongside a custom quote and forwards the selected plan', () => {
    const { container } = render(
      <PricingBlockComponent
        block={{
          blockType: 'pricing',
          customFrom: 100,
          plans: [
            { ...defaultPlans[0], price: 0 },
            { ...defaultPlans[1], price: 18000 },
            { ...customPlan, price: null },
          ],
        }}
      />,
    )

    expect(screen.getByText('電話対応プランの全サービス')).toBeTruthy()
    expect(screen.getAllByText('/月')).toHaveLength(2)
    const cards = container.querySelectorAll('.pricing-card')
    expect(cards[0].querySelector('.pricing-card__price')?.textContent).toMatch(/0.*\/月/)
    expect(cards[2].querySelector('.pricing-card__price')?.textContent).toBe('個別見積もり')
    const href = cards[2].querySelector('a')?.getAttribute('href')
    expect(href).toBe('/contact?plan=' + encodeURIComponent('カスタムプラン') + '&billing=monthly')
  })

  it('also supports an omitted price on a new custom card', () => {
    render(
      <PricingBlockComponent
        block={{ blockType: 'pricing', customFrom: 100, plans: [customPlan] }}
      />,
    )
    expect(screen.getByText('個別見積もり')).toBeTruthy()
    expect(screen.queryByText('/月')).toBeNull()
  })
})

describe('Listing calculator', () => {
  const calculator: PricingComponentBlock = {
    ...block,
    plans: [
      { ...defaultPlans[0], price: 1230, recommended: true },
      { ...defaultPlans[1], price: 2000 },
      { ...customPlan, price: 7777 },
    ],
  }

  const enter = (value: string) =>
    fireEvent.change(screen.getByRole('textbox'), { target: { value } })

  it.each([
    ['1', '￥1,230'],
    ['9', '￥11,070'],
    ['10', '￥11,680'],
    ['29', '￥33,880'],
    ['30', '￥34,310'],
    ['49', '￥56,050'],
    ['50', '￥56,580'],
    ['59', '￥66,760'],
    ['60', '￥67,150'],
    ['99', '￥110,810'],
    ['100', '￥111,930'],
  ])('prices all %s listings using one matching tier', (count, price) => {
    render(<PricingBlockComponent block={calculator} />)
    enter(count)
    expect(screen.getByText(price)).toBeTruthy()
    expect(screen.getByText('個別見積もり')).toBeTruthy()
  })

  it('rounds the monthly bill once before charging for eleven months', () => {
    render(<PricingBlockComponent block={calculator} />)
    enter('１１')
    expect(screen.getByText('￥12,850')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /年払い/ }))
    expect(screen.getByText('￥141,350')).toBeTruthy()
    expect(screen.getAllByText('/年')).toHaveLength(2)
    const href = screen.getAllByRole('link')[0].getAttribute('href')!
    expect(Object.fromEntries(new URL(href, 'https://test.example').searchParams)).toEqual({
      listings: '11',
      billing: 'yearly',
      plan: defaultPlans[0].planName,
    })
    fireEvent.click(screen.getByRole('button', { name: '月払い' }))
    expect(screen.getByText('￥12,850')).toBeTruthy()
  })

  it('switches the highlight to custom and removes numeric estimates above 100', () => {
    const { container } = render(<PricingBlockComponent block={calculator} />)
    for (const count of ['101', '125']) {
      enter(count)
      expect(screen.queryByText(/￥/)).toBeNull()
      expect(screen.queryByText('人気')).toBeNull()
      const featured = container.querySelectorAll('.pricing-card--featured')
      expect(featured).toHaveLength(1)
      expect(featured[0].textContent).toContain('カスタムプラン')
      expect(featured[0].querySelector('a')?.getAttribute('href')).toContain('listings=' + count)
    }
    enter('100')
    expect(screen.getByText('人気')).toBeTruthy()
    expect(screen.queryByText('おすすめ')).toBeNull()
  })

  it('uses editable thresholds independent of row order and accepts an empty schedule', () => {
    const custom = {
      ...calculator,
      customFrom: 8,
      discountTiers: [
        { minListings: 5, discountPercent: 15 },
        { minListings: 2, discountPercent: 3 },
      ],
    }
    const view = render(<PricingBlockComponent block={custom} />)
    enter('5')
    expect(screen.getByText('￥8,500')).toBeTruthy()
    enter('9')
    expect(screen.getByText('おすすめ')).toBeTruthy()
    view.rerender(<PricingBlockComponent block={{ ...calculator, discountTiers: [] }} />)
    enter('10')
    expect(screen.getByText('￥20,000')).toBeTruthy()
  })

  it('never forwards an invalid count or silently estimates a single listing for it', () => {
    render(<PricingBlockComponent block={calculator} />)
    for (const input of ['-1', '0', '1.5', '1e2', '99999999999999999']) {
      enter(input)
      expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true')
      expect(screen.queryByText(/￥/)).toBeNull()
      expect(screen.getAllByRole('link')[0].getAttribute('href')).not.toContain('listings=')
    }
    enter('')
    expect(screen.getByText('￥1,230')).toBeTruthy()
  })
})

it('caps both controls and the CTA without inferring a custom plan from a missing price', () => {
  const { container } = render(
    <PricingBlockComponent
      block={{
        ...block,
        sliderMax: 200,
        plans: [...block.plans, { planName: 'Other', contents: [] }],
      }}
    />,
  )
  expect(screen.getByRole('slider').getAttribute('max')).toBe('100')
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '125' } })
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('100')
  expect(container.querySelector('.pricing-card--featured')).toBeNull()
  expect(container.querySelectorAll('.pricing-card')).toHaveLength(2)
  expect(screen.getByRole('link').getAttribute('href')).toContain('listings=100')
  expect(screen.getByText('￥273,000')).toBeTruthy()
})

describe('Listing slider range', () => {
  const slider = () => screen.getByRole('slider') as HTMLInputElement
  const enter = (value: string) =>
    fireEvent.change(screen.getByRole('textbox'), { target: { value } })
  const drag = (value: string) => fireEvent.change(slider(), { target: { value } })
  const withCustomPlan: PricingComponentBlock = {
    ...block,
    plans: [{ ...defaultPlans[0], price: 1230 }, { ...customPlan, price: null }],
  }

  it('defaults to a maximum of 50', () => {
    render(<PricingBlockComponent block={block} />)
    expect(slider().max).toBe('50')
    expect(screen.getByText('50')).toBeTruthy()
  })

  it('stops at its own maximum while typed counts still reach the estimate limit', () => {
    render(<PricingBlockComponent block={{ ...block, sliderMax: 20 }} />)
    expect(slider().max).toBe('20')
    enter('80')
    expect(slider().value).toBe('20')
    expect(screen.getByRole('link').getAttribute('href')).toContain('listings=80')
  })

  it('leaves the custom plan to typed counts when the slider stops at the estimate limit', () => {
    const { container } = render(
      <PricingBlockComponent block={{ ...withCustomPlan, sliderMax: 50 }} />,
    )
    expect(slider().max).toBe('50')
    expect(screen.getByText('50')).toBeTruthy()
    drag('50')
    expect(container.querySelector('.pricing-card--featured')).toBeNull()
    enter('101')
    expect(container.querySelectorAll('.pricing-card--featured')).toHaveLength(1)
    expect(screen.getByText('101件以上は個別にお見積もりします。')).toBeTruthy()
  })

  it('reaches the custom plan by dragging when the slider extends past the estimate limit', () => {
    const { container } = render(
      <PricingBlockComponent block={{ ...withCustomPlan, customFrom: 30, sliderMax: 50 }} />,
    )
    expect(slider().max).toBe('50')
    expect(screen.getByText('50+')).toBeTruthy()
    drag('31')
    expect(container.querySelectorAll('.pricing-card--featured')).toHaveLength(1)
    expect(slider().getAttribute('aria-valuetext')).toBe('31+')
    expect(screen.getByText('31件以上は個別にお見積もりします。')).toBeTruthy()
  })
})
