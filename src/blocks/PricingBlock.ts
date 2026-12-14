import type { Block } from 'payload'

import { homepageLink } from '@/fields/link'
import { manualAnchorField } from '@/fields/pageAnchor'

import { defaultPlans } from './Pricing/defaultPlans'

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
                  type: 'row',
                  fields: [
                    {
                      name: 'price',
                      type: 'number',
                      admin: {
                        description: 'Monthly price in yen. Leave blank for 個別見積もり.',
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
