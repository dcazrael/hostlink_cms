import type { Block, NumberFieldSingleValidation } from 'payload'

import { homepageLink } from '@/fields/link'
import { manualAnchorField } from '@/fields/pageAnchor'

import { defaultPlans } from './Pricing/defaultPlans'
import { defaultCustomFrom, defaultDiscountTiers } from './Pricing/pricing'

const wholeNumber: NumberFieldSingleValidation = (value, { min, max, required }) => {
  if (value == null && !required) return true
  if (value == null || !Number.isSafeInteger(value)) return 'Enter a whole number.'
  if (min != null && value < min) return `Enter at least ${min}.`
  if (max != null && value > max) return `Enter no more than ${max}.`
  return true
}

const pricingStylePresetFieldOptions = [
  { label: '🟢 Style 1 - Emerald', value: 'style1' },
  { label: '🔵 Style 2 - Blue', value: 'style2' },
  { label: '🟡 Style 3 - Amber', value: 'style3' },
  { label: '🟣 Style 4 - Violet', value: 'style4' },
  { label: '🟠 Style 5 - Orange', value: 'style5' },
]

export const PricingBlock: Block = {
  slug: 'pricing',
  interfaceName: 'PricingComponentBlock',
  fields: [
    manualAnchorField(),
    {
      name: 'customFrom',
      label: 'Custom quote from (listings)',
      type: 'number',
      defaultValue: defaultCustomFrom,
      min: 1,
      required: true,
      validate: wholeNumber,
      admin: {
        description:
          'At this count and above, highlight the custom plan and stop estimating totals.',
      },
    },
    {
      name: 'discountTiers',
      type: 'array',
      defaultValue: defaultDiscountTiers,
      admin: {
        description:
          'The highest matching minimum applies to all listings. Below the first minimum the discount is 0%.',
      },
      validate: (rows, { siblingData }) => {
        if (!Array.isArray(rows)) return true
        const limits = rows.map((row) => (row as { minListings: number }).minListings)
        if (new Set(limits).size !== limits.length) return 'Each minimum must be unique.'
        const { customFrom } = siblingData as { customFrom?: number }
        if (customFrom && limits.some((limit) => limit >= customFrom)) {
          return 'Discounts must start below the custom quote threshold.'
        }
        return true
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'minListings',
              label: 'Minimum listings',
              type: 'number',
              min: 1,
              required: true,
              validate: wholeNumber,
            },
            {
              name: 'discountPercent',
              label: 'Discount (%)',
              type: 'number',
              min: 0,
              max: 100,
              required: true,
              validate: wholeNumber,
            },
          ],
        },
      ],
    },
    {
      name: 'plans',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 4,
      defaultValue: defaultPlans,
      admin: {
        initCollapsed: true,
      },
      labels: {
        singular: 'Plan',
        plural: 'Plans',
      },
      fields: [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'Overview',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'planName',
                      type: 'textarea',
                      required: true,
                      admin: {
                        width: '70%',
                      },
                    },
                    {
                      name: 'recommended',
                      type: 'checkbox',
                      defaultValue: false,
                      admin: {
                        style: {
                          alignSelf: 'flex-end',
                        },
                        width: '30%',
                      },
                    },
                  ],
                },
                {
                  name: 'planSub',
                  type: 'textarea',
                },
                {
                  name: 'customPlan',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: {
                    description:
                      'Show a quote instead of a price and highlight this card at the custom threshold.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'price',
                      label: 'Monthly price per listing (¥)',
                      type: 'number',
                      min: 0,
                      validate: wholeNumber,
                      admin: {
                        condition: (_, siblingData) => !siblingData?.customPlan,
                        description: 'Leave blank for 個別見積もり.',
                        width: '35%',
                      },
                    },
                    {
                      name: 'priceDisclaimer',
                      type: 'textarea',
                      admin: {
                        width: '65%',
                      },
                    },
                  ],
                },
                {
                  name: 'stylePreset',
                  type: 'select',
                  defaultValue: 'style1',
                  options: pricingStylePresetFieldOptions,
                  admin: {
                    width: '50%',
                  },
                },
              ],
            },
            {
              label: 'Includes',
              fields: [
                {
                  name: 'contents',
                  type: 'array',
                  required: true,
                  minRows: 1,
                  maxRows: 12,
                  admin: {
                    initCollapsed: true,
                  },
                  labels: {
                    singular: 'Included item',
                    plural: 'Included items',
                  },
                  fields: [
                    {
                      name: 'text',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'tooltip',
                      type: 'textarea',
                    },
                  ],
                },
              ],
            },
            {
              label: 'CTA',
              fields: [
                homepageLink({
                  name: 'cta',
                  label: 'CTA',
                }),
              ],
            },
          ],
        },
      ],
    },
  ],
}
