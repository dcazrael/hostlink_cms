import type { PricingComponentBlock } from '@/payload-types'

export type Billing = 'monthly' | 'yearly'
export type Tier = NonNullable<PricingComponentBlock['discountTiers']>[number]

export const defaultCustomFrom = 100
export const defaultSliderMax = 50
export const defaultDiscountTiers: Tier[] = [
  { minListings: 10, discountPercent: 5 },
  { minListings: 30, discountPercent: 7 },
  { minListings: 50, discountPercent: 8 },
  { minListings: 60, discountPercent: 9 },
]

export const validateDiscountTiers = (tiers: Tier[], customFrom = defaultCustomFrom) => {
  const sorted = [...tiers].sort((a, b) => a.minListings - b.minListings)
  let previousMinimum = 0
  let previousDiscount = 0

  for (const { minListings, discountPercent } of sorted) {
    if (minListings === previousMinimum) return 'Each minimum must be unique.'
    if (minListings > customFrom) return 'Discounts cannot start above the estimate limit.'

    // At n listings the extra discount applies to all n. It cannot exceed the
    // value of one listing at the previous rate. Rounding down preserves this order.
    const maxDiscount = previousDiscount + Math.floor((100 - previousDiscount) / minListings)
    if (discountPercent > maxDiscount) {
      return `At ${discountPercent}% off, ${minListings} listings cost less than ${minListings - 1}. Use ${maxDiscount}% or less at this threshold.`
    }
    previousMinimum = minListings
    previousDiscount = discountPercent
  }
  return true
}

export const parseListingCount = (value: unknown): number | null => {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  if (!/^\d+$/.test(String(value))) return null
  const count = Number(value)
  return Number.isSafeInteger(count) && count > 0 ? count : null
}

export const discountFor = (count: number, tiers: Tier[]) => {
  let best: Tier | undefined
  for (const tier of tiers) {
    if (count >= tier.minListings && (!best || tier.minListings > best.minListings)) best = tier
  }
  return best?.discountPercent ?? 0
}

export const estimatePrice = (
  price: number,
  count: number,
  discountPercent: number,
  billing: Billing,
) => {
  // Keep percentages integral until rounding the entire monthly bill to ¥10.
  const monthly = Math.floor((price * count * (100 - discountPercent)) / 1000) * 10
  return billing === 'yearly' ? monthly * 11 : monthly
}
