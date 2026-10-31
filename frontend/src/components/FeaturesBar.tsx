'use client'

import { useI18n } from '@/i18n/I18nContext'
import { useStoreSettings } from '@/lib/storeApi'
import type { TKey } from '@/i18n/dictionary'
import { LeafIcon, ChefHatIcon, SparklesIcon, TruckIcon, ShoppingBagIcon } from './Icons'

const features: { Icon: React.ComponentType<{ className?: string }>; titleKey: TKey; descKey: TKey }[] = [
  { Icon: LeafIcon,     titleKey: 'features.fresh.title',     descKey: 'features.fresh.desc' },
  { Icon: SparklesIcon, titleKey: 'features.vegan.title',     descKey: 'features.vegan.desc' },
  { Icon: ChefHatIcon,  titleKey: 'features.authentic.title', descKey: 'features.authentic.desc' },
  { Icon: TruckIcon,    titleKey: 'features.fast.title',      descKey: 'features.fast.desc' },
]

// Thay ô "Schnelle Lieferung" khi quán tạm chỉ cho lấy tại chỗ
const pickupFeature = { Icon: ShoppingBagIcon, titleKey: 'features.pickup.title' as TKey, descKey: 'features.pickup.desc' as TKey }

export default function FeaturesBar() {
  const { t } = useI18n()
  const { store } = useStoreSettings()
  const pickupOnly = store?.fulfillment?.delivery === false
  const shown = pickupOnly
    ? features.map(f => (f.titleKey === 'features.fast.title' ? pickupFeature : f))
    : features
  return (
    <section className="border-y border-[#c83228]/25 py-9 sm:py-12" style={{ backgroundColor: '#120806', color: 'var(--customer-text)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        {shown.map(({ Icon, titleKey, descKey }) => (
          <div key={titleKey} className="flex min-w-0 items-start gap-4">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-[#c83228]/50 bg-[#c83228]/10 text-[#c83228] sm:h-12 sm:w-12">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="mb-1 font-display text-base font-bold text-white">{t(titleKey)}</h3>
              <p className="text-sm leading-snug text-white/55">{t(descKey)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
