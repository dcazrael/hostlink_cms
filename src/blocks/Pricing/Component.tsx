'use client'

import { usePathname } from 'next/navigation'
import React, { useId, useState } from 'react'

import { PricingPlanCard } from '@/components/pricing/PricingPlanCard'
import {
  appendQueryParamsToHomepageHref,
  resolveHomepageLinkHref,
} from '@/components/homepage/utils'
import { getLocaleFromPathname } from '@/i18n/config'
import type { PricingComponentBlock } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { defaultCustomPlan } from './defaultPlans'
import {
  type Billing,
  defaultCustomFrom,
  defaultDiscountTiers,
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

  // A blank calculator previews one listing without answering the required contact question.
  const listings = parseListingCount(input)
  const invalid = input !== '' && !listings
  const count = listings ?? 1
  const customFrom = block.customFrom ?? defaultCustomFrom
  const custom = !invalid && count >= customFrom
  const hasMarkedPlan = plans.some((plan) => plan.customPlan)
  const isCustomPlan = (plan: Plan) =>
    hasMarkedPlan ? Boolean(plan.customPlan) : plan.price == null
  // Older sections can have only priced cards. Still offer a route to a quote at the cutoff.
  const visiblePlans = custom && !plans.some(isCustomPlan) ? [defaultCustomPlan] : plans
  const discount = discountFor(count, block.discountTiers ?? defaultDiscountTiers)
  const yearly = billing === 'yearly'

  let summary = en
    ? `${yearly ? 'Annual' : 'Monthly'} estimate for ${count} ${count === 1 ? 'listing' : 'listings'}`
    : `${count}件分の${yearly ? '年間' : '月間'}料金の目安`
  if (invalid) {
    summary = en ? 'Enter a whole number of at least 1.' : '物件数は1以上の整数で入力してください。'
  } else if (custom) {
    summary = en
      ? `Contact us for a quote for ${customFrom}+ listings.`
      : `${customFrom}件以上は個別にお見積もりします。`
  }

  return (
    <div className="pricing-section">
      <div className="mb-6 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-3xl border border-border bg-card p-3 shadow-sm md:gap-6 md:px-6">
          <label className="flex items-center gap-3 text-sm font-semibold">
            {en ? 'Planned listings' : '運営予定の物件数'}
            <input
              aria-describedby={id}
              aria-invalid={invalid}
              className="h-11 w-24 rounded-xl border border-input bg-background px-3 text-center text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive"
              inputMode="numeric"
              onChange={(event) => setInput(event.target.value.normalize('NFKC'))}
              placeholder="1"
              type="text"
              value={input}
            />
          </label>
          <div
            role="group"
            aria-label={en ? 'Billing period' : 'お支払い方法'}
            className="inline-flex rounded-full bg-background p-1 text-sm font-semibold"
          >
            {(['monthly', 'yearly'] as const).map((period) => (
              <button
                key={period}
                type="button"
                aria-pressed={billing === period}
                onClick={() => setBilling(period)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
              >
                {period === 'monthly' ? (en ? 'Monthly' : '月払い') : en ? 'Yearly' : '年払い'}
                {period === 'yearly' && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    {en ? '1 month free' : '1か月分無料'}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <p
          id={id}
          role="status"
          className={cn('text-center text-sm', invalid && 'text-destructive')}
        >
          {summary}
          {!invalid && !custom && discount > 0 && (
            <strong className="ml-2 rounded-full bg-accent px-3 py-1 text-accent-foreground">
              {en ? `${discount}% off` : `物件数割引 ${discount}%`}
            </strong>
          )}
        </p>
      </div>
      <div
        className={cn(
          'pricing-section__grid',
          visiblePlans.length === 1
            ? 'pricing-section__grid--single'
            : 'pricing-section__grid--multi',
        )}
      >
        {visiblePlans.map((plan, planIndex) => {
          const highlighted = custom && isCustomPlan(plan)
          const unavailable = custom && !highlighted
          const price =
            custom || invalid || plan.customPlan || plan.price == null
              ? null
              : estimatePrice(plan.price, count, discount, billing)
          let priceLabel: string | undefined
          if (unavailable)
            priceLabel = en ? `Under ${customFrom} listings` : `${customFrom}件未満が対象`
          if (invalid && !plan.customPlan && plan.price != null) priceLabel = '—'
          return (
            <PricingPlanCard
              key={plan.id || planIndex}
              cta={unavailable ? null : resolvePricingPlanCta(plan, listings, billing, pathname)}
              contents={plan.contents}
              planName={plan.planName}
              planSub={plan.planSub}
              price={price}
              billing={billing}
              locale={locale}
              priceLabel={priceLabel}
              priceDisclaimer={priceLabel ? null : plan.priceDisclaimer}
              recommended={custom ? false : plan.recommended}
              highlighted={highlighted}
              stylePreset={plan.stylePreset}
            />
          )
        })}
      </div>
    </div>
  )
}
