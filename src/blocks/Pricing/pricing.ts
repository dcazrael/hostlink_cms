import type { PricingComponentBlock } from '@/payload-types'

export type Billing = 'monthly' | 'yearly'
type Tier = NonNullable<PricingComponentBlock['discountTiers']>[number]

export const defaultCustomFrom = 100
export const defaultDiscountTiers: Tier[] = [
  { minListings: 10, discountPercent: 5 },
  { minListings: 30, discountPercent: 7 },
  { minListings: 60, discountPercent: 9 },
]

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
