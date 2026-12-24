import { describe, expect, it } from 'vitest'
import {
  defaultDiscountTiers,
  discountFor,
  estimatePrice,
  validateDiscountTiers,
} from '@/blocks/Pricing/pricing'

describe('Pricing tier validation', () => {
  it('rejects the original drop at 60 even when rows are out of order', () => {
    const tiers = defaultDiscountTiers.filter((tier) => tier.minListings !== 50).reverse()
    expect(validateDiscountTiers(tiers)).toBe(
      'At 9% off, 60 listings cost less than 59. Use 8% or less at this threshold.',
    )
    expect(tiers.map((tier) => tier.minListings)).toEqual([60, 30, 10])
  })

  it('checks the first discount against the full price, allowing a tie', () => {
    expect(validateDiscountTiers([{ minListings: 10, discountPercent: 11 }])).toContain(
      '10 listings cost less than 9',
    )
    expect(validateDiscountTiers([{ minListings: 10, discountPercent: 10 }])).toBe(true)
    expect(validateDiscountTiers([])).toBe(true)
  })

  it('allows a unique minimum up to the last priced count', () => {
    const tier = { minListings: 5, discountPercent: 5 }
    expect(validateDiscountTiers([tier, tier])).toContain('unique')
    expect(validateDiscountTiers([tier], 5)).toBe(true)
    expect(validateDiscountTiers([tier], 4)).toContain('estimate limit')
  })

  it.each(['monthly', 'yearly'] as const)(
    'keeps every default %s total increasing for a ¥1,200 plan',
    (billing) => {
      expect(validateDiscountTiers(defaultDiscountTiers)).toBe(true)
      const total = (count: number) =>
        estimatePrice(1200, count, discountFor(count, defaultDiscountTiers), billing)
      for (let count = 2; count < 100; count++) {
        expect(total(count)).toBeGreaterThan(total(count - 1))
      }
    },
  )
})
