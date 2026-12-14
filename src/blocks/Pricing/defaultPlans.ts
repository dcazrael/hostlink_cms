import type { PricingComponentBlock } from '@/payload-types'

const contact = {
  type: 'external',
  url: '/contact',
  variant: 'primary',
  withIcon: true,
  icon: 'arrowRight',
} as const

export const defaultPlans: PricingComponentBlock['plans'] = [
  {
    planName: '電話対応プラン',
    planSub: 'ゲストからの電話に対応します。',
    stylePreset: 'style4',
    contents: [{ text: '電話でのお問い合わせ対応' }],
    cta: { ...contact, label: '相談する' },
  },
  {
    planName: 'メッセージ対応プラン',
    planSub: '電話とメッセージの両方に対応します。',
    stylePreset: 'style2',
    contents: [{ text: '電話対応プランの全サービス' }, { text: 'ゲストへのメッセージ返信' }],
    cta: { ...contact, label: '相談する' },
  },
  {
    planName: 'カスタムプラン',
    planSub: '施設の運営に合わせて対応内容をご提案します。',
    stylePreset: 'style3',
    contents: [{ text: '対応範囲のご相談' }, { text: 'ご希望に応じたお見積もり' }],
    cta: { ...contact, label: '見積もりを相談する' },
  },
]
