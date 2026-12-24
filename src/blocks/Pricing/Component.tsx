'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React, { useId, useState } from 'react'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { PricingPlanCard } from '@/components/pricing/PricingPlanCard'
import {
  appendQueryParamsToHomepageHref,
  resolveHomepageLinkHref,
} from '@/components/homepage/utils'
import { getLocaleFromPathname } from '@/i18n/config'
import type { PricingComponentBlock } from '@/payload-types'
import { cn } from '@/utilities/ui'
import {
  type Billing,
  defaultCustomFrom,
  defaultDiscountTiers,
  defaultSliderMax,
  discountFor,
  estimatePrice,
  parseListingCount,
} from './pricing'

type Plan = PricingComponentBlock['plans'][number]

const resolvePricingPlanCta = (
  plan: Plan,
  listings: number | null,
  billing: Billing,
  pathname: string,
) => {
  const { cta, planName } = plan
  const href = resolveHomepageLinkHref(cta)
  if (!href || !cta?.label) return null

  return {
    href: appendQueryParamsToHomepageHref(href.startsWith('#') ? pathname + href : href, {
      plan: planName,
      listings,
      billing,
    }),
    label: cta.label,
    variant: cta.variant,
    icon: cta.icon,
    withIcon: cta.withIcon,
  }
}

type Props = {
  block: PricingComponentBlock
}

export const PricingBlockComponent: React.FC<Props> = ({ block }) => {
  const [input, setInput] = useState('')
  const [billing, setBilling] = useState<Billing>('monthly')
  const id = useId()
  const pathname = usePathname() || '/'
  const locale = getLocaleFromPathname(pathname)
  const en = locale === 'en'
  const plans = block.plans || []
  if (!plans.length) return null

  const limit = block.customFrom ?? defaultCustomFrom
  const hasCustomPlan = plans.some((plan) => plan.customPlan)
  const configuredMax = block.sliderMax ?? defaultSliderMax
  // Without a custom plan the calculator stops at the estimate limit, so the
  // slider never reaches past it. With one, the configured maximum stands.
  const sliderMax = hasCustomPlan ? configuredMax : Math.min(configuredMax, limit)
  // First count that needs a quote, independent of where the slider ends.
  const quoteFrom = limit + 1
  const updateCount = (value: string) => {
    const normalized = value.normalize('NFKC')
    const parsed = parseListingCount(normalized)
    setInput(!hasCustomPlan && parsed && parsed > limit ? String(limit) : normalized)
  }

  // A blank calculator previews one listing without answering the required contact question.
  const listings = parseListingCount(input)
  const invalid = input !== '' && !listings
  const count = listings ?? 1
  const sliderValue = Math.min(count, sliderMax)
  const position = `${((sliderValue - 1) / Math.max(1, sliderMax - 1)) * 100}%`
  const custom = hasCustomPlan && count > limit
  const discount = discountFor(count, block.discountTiers ?? defaultDiscountTiers)
  const yearly = billing === 'yearly'

  let summary = en
    ? `${yearly ? 'Annual' : 'Monthly'} estimate for ${count} ${count === 1 ? 'listing' : 'listings'}`
    : `${count}件分の${yearly ? '年間' : '月間'}料金の目安`
  if (invalid) {
    summary = en ? 'Enter a whole number of at least 1.' : '物件数は1以上の整数で入力してください。'
  } else if (custom) {
    summary = en
      ? `Contact us for a quote for ${quoteFrom}+ listings.`
      : `${quoteFrom}件以上は個別にお見積もりします。`
  }

  return (
    <div className="section-content">
      <div className="mx-auto mb-8 flex max-w-xl flex-col items-center gap-3">
        <SegmentedControl <Billing>
          label={en ? 'Billing period' : 'お支払い方法'}
          options={[
            { value: 'monthly', label: en ? 'Monthly' : '月払い' },
            { value: 'yearly', label: en ? 'Yearly' : '年払い' },
          ]}
          value={billing}
          onValueChange={setBilling}
        />
        <label htmlFor={`${id}-count`} className="mt-3 text-sm font-semibold">
          {en ? 'Planned listings' : '運営予定の物件数'}
        </label>
        <div className="flex w-full items-center gap-3 text-sm font-semibold tabular-nums">
          <span aria-hidden="true">1</span>
          <div className="group relative flex h-11 min-w-0 flex-1 items-center">
            <input
              type="range"
              min={1}
              max={sliderMax}
              step={1}
              value={sliderValue}
              aria-label={en ? 'Listing count' : '物件数を調整'}
              aria-valuetext={custom ? quoteFrom + '+' : String(count)}
              className="listing-range absolute inset-0 h-full w-full cursor-grab appearance-none opacity-0 active:cursor-grabbing"
              onChange={(event) => setInput(event.currentTarget.value)}
            />
            <div className="pointer-events-none relative mx-10 h-2 flex-1 rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: position }} />
              <div
                className="absolute top-1/2 flex h-10 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-card shadow-md ring-1 ring-border group-focus-within:ring-2 group-focus-within:ring-ring"
                style={{ left: position }}
              >
                <ChevronLeft aria-hidden className="size-4 text-muted-foreground" />
                <input
                  id={`${id}-count`}
                  aria-describedby={id}
                  aria-invalid={invalid}
                  className="pointer-events-auto h-full w-10 bg-transparent text-center text-base font-bold outline-none placeholder:text-foreground aria-invalid:text-destructive"
                  inputMode="numeric"
                  onChange={(event) => updateCount(event.target.value)}
                  onFocus={(event) => event.target.select()}
                  placeholder="1"
                  type="text"
                  value={input}
                />
                <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
              </div>
            </div>
          </div>
          <span aria-hidden="true">
            {sliderMax}
            {sliderMax > limit && '+'}
          </span>
        </div>
        <p
          id={id}
          role="status"
          className={cn('text-center text-sm text-muted-foreground', invalid && 'text-destructive')}
        >
          {summary}
          {yearly && !custom && !invalid && (en ? ' · One month free' : '（1か月分無料）')}
        </p>
      </div>
      <div
        className={cn(
          'pricing-section__grid',
          plans.length === 2 && '2xl:grid-cols-2!',
          plans.length === 1 ? 'pricing-section__grid--single' : 'pricing-section__grid--multi',
        )}
      >
        {plans.map((plan, planIndex) => {
          const highlighted = custom && Boolean(plan.customPlan)
          const unavailable = custom && !highlighted
          const price =
            custom || invalid || plan.customPlan || plan.price == null
              ? null
              : estimatePrice(plan.price, count, discount, billing)
          let priceLabel: string | undefined
          if (unavailable) {
            priceLabel = en ? `Available for up to ${limit} listings` : `${limit}物件までご利用可能`
          }
          if (invalid && !plan.customPlan && plan.price != null) priceLabel = '—'
          return (
            <PricingPlanCard
              key={plan.id || planIndex}
              cta={resolvePricingPlanCta(plan, listings, billing, pathname)}
              contents={plan.contents}
              planName={plan.planName}
              planSub={plan.planSub}
              price={price}
              billing={billing}
              locale={locale}
              priceLabel={priceLabel}
              priceDisclaimer={priceLabel && !unavailable ? null : plan.priceDisclaimer}
              recommended={custom ? false : plan.recommended}
              highlighted={highlighted}
              dimmed={unavailable}
              stylePreset={plan.stylePreset}
            />
          )
        })}
      </div>
    </div>
  )
}
