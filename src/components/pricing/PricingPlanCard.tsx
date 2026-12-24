import * as React from 'react'
import { ArrowRight, CircleCheckBig, CircleHelp, Mail, Phone, Star } from 'lucide-react'
import type { Billing } from '@/blocks/Pricing/pricing'
import type { AppLocale } from '@/i18n/config'
import { LocalizedLink } from '@/components/LocalizedLink'
import { cn } from '@/utilities/ui'

export type PricingPlanCardStylePreset = 'style1' | 'style2' | 'style3' | 'style4' | 'style5'

export type PricingPlanCardContent = {
  id?: string | null
  text: string
  tooltip?: string | null
}

export type PricingPlanCardCTA = {
  label?: string | null
  href?: string | null
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | null
  icon?: 'arrowRight' | 'mail' | 'phone' | null
  withIcon?: boolean | null
}

export type PricingPlanCardProps = {
  planName: string
  planSub?: string | null
  recommended?: boolean | null
  stylePreset?: PricingPlanCardStylePreset | null
  billing?: Billing
  locale?: AppLocale
  highlighted?: boolean
  dimmed?: boolean
  priceLabel?: string
  price?: number | null
  priceDisclaimer?: string | null
  contents?: PricingPlanCardContent[] | null
  cta?: PricingPlanCardCTA | null
}

const pricingStylePresetClassMap = {
  style1: 'pricing-card--style1',
  style2: 'pricing-card--style2',
  style3: 'pricing-card--style3',
  style4: 'pricing-card--style4',
  style5: 'pricing-card--style5',
} as const

const linkIconMap = {
  arrowRight: ArrowRight,
  mail: Mail,
  phone: Phone,
} as const

const resolveCtaVariant = (value: PricingPlanCardCTA['variant']) => {
  if (value === 'secondary' || value === 'outline' || value === 'ghost') return value
  return 'primary'
}

const resolveStylePresetClassName = (
  value: PricingPlanCardStylePreset | null | undefined,
): (typeof pricingStylePresetClassMap)[keyof typeof pricingStylePresetClassMap] => {
  if (value && value in pricingStylePresetClassMap) {
    return pricingStylePresetClassMap[value]
  }
  return pricingStylePresetClassMap.style1
}

const formatPrice = (price: number): string =>
  new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(price)

const PricingPlanCTAButton: React.FC<{
  link?: PricingPlanCardCTA | null
  unavailable?: boolean
}> = ({ link, unavailable }) => {
  if (!link?.href || !link.label) return null

  const variant = resolveCtaVariant(link.variant)
  const Icon = link.withIcon === false ? null : link.icon ? linkIconMap[link.icon] : ArrowRight
  const className = cn(
    'pricing-card__cta',
    variant === 'secondary' && 'pricing-card__cta--secondary',
    variant === 'outline' && 'pricing-card__cta--outline',
    variant === 'ghost' && 'pricing-card__cta--ghost',
  )
  const content = (
    <>
      <span>{link.label}</span>
      {Icon ? <Icon className="pricing-card__cta-icon" /> : null}
    </>
  )

  // Keep the footer's space without leaving an unavailable plan's CTA interactive.
  return unavailable ? (
    <div aria-hidden="true" className={cn(className, 'pointer-events-none!')}>
      {content}
    </div>
  ) : (
    <LocalizedLink className={className} href={link.href}>
      {content}
    </LocalizedLink>
  )
}

/**
 * Shared pricing card presentation using the real website pricing-card CSS system.
 * This is the single source of truth for Storybook and the live Pricing block.
 *
 * @summary shared pricing card that reuses the real website pricing CSS
 */
export const PricingPlanCard: React.FC<PricingPlanCardProps> = ({
  planName,
  planSub,
  recommended,
  stylePreset,
  billing = 'monthly',
  locale = 'ja',
  highlighted,
  dimmed,
  priceLabel,
  price,
  priceDisclaimer,
  contents,
  cta,
}) => {
  const en = locale === 'en'
  const period = billing === 'yearly' ? (en ? '/year' : '/年') : en ? '/month' : '/月'
  const stylePresetClassName = resolveStylePresetClassName(stylePreset)
  const availabilityLabel = dimmed && priceLabel

  return (
    <div
      className={cn(
        'pricing-card',
        stylePresetClassName,
        (highlighted || recommended) && 'pricing-card--featured',
        'motion-safe:transition-[scale,opacity] motion-safe:duration-300 motion-safe:ease-in-out',
        highlighted && 'z-10 scale-105',
        dimmed && 'scale-95 opacity-50',
      )}
    >
      <div className="pricing-card__surface">
        <div className="pricing-card__header">
          <div className="pricing-card__heading">
            <h3 className="pricing-card__title whitespace-pre-line">{planName}</h3>
            {planSub ? (
              <p className="pricing-card__plan-sub whitespace-pre-line">{planSub}</p>
            ) : null}
          </div>
          {highlighted || recommended ? (
            <span className="pricing-card__chip">
              <div className="pricing-card__chip-icon-wrap">
                <Star className="pricing-card__chip-icon" />
              </div>
              <span>{highlighted ? (en ? 'Recommended' : 'おすすめ') : en ? 'Popular' : '人気'}</span>
            </span>
          ) : null}
        </div>

        <div className="pricing-card__divider" />

        <p className="pricing-card__includes-label">{en ? 'Includes' : 'サービス内容'}</p>

        <ul className="pricing-card__list">
          {(contents || []).map((item, itemIndex) => {
            const hasTooltip = Boolean(item.tooltip && item.tooltip.trim().length > 0)
            return (
              <li className="pricing-card__item" key={item.id || itemIndex}>
                <span className="pricing-card__item-main">
                  <CircleCheckBig className="pricing-card__check" />
                  <span>{item.text}</span>
                </span>

                {hasTooltip ? (
                  <span className="pricing-card__tooltip-wrap">
                    <button
                      aria-label={en ? `More information about ${item.text}` : `${item.text}の詳細`}
                      className="pricing-card__tooltip-trigger"
                      type="button"
                    >
                      <CircleHelp className="pricing-card__tooltip-icon" />
                    </button>
                    <span className="pricing-card__tooltip">{item.tooltip}</span>
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>

        <div className="pricing-card__price-wrap">
          <p
            className={cn(
              'pricing-card__price',
              price == null && 'text-2xl',
              availabilityLabel && 'grid place-items-center',
              'tabular-nums text-center',
            )}
          >
            {availabilityLabel ? (
              <span className="text-sm font-medium text-muted-foreground">{availabilityLabel}</span>
            ) : price == null ? (
              (priceLabel ?? (en ? 'Request a quote' : '個別見積もり'))
            ) : (
              <>
                {formatPrice(price)} <span className="pricing-card__price-period">{period}</span>
              </>
            )}
          </p>
          {priceDisclaimer ? (
            <p className={cn('pricing-card__price-disclaimer', dimmed && 'invisible')}>
              {priceDisclaimer}
            </p>
          ) : null}
        </div>
      </div>
      <PricingPlanCTAButton link={cta} unavailable={dimmed} />
    </div>
  )
}
