'use client'

import { useMenuCategories } from '@/lib/menuApi'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import { ArrowRightIcon, FlameIcon } from './Icons'
import NormalizedDishImage from './NormalizedDishImage'

export default function PopularDishes() {
  const { t, locale } = useI18n()
  const { store } = useStoreSettings()
  const menuCategories = useMenuCategories()
  const popularItems = menuCategories
    .flatMap(category => category.items.map(item => ({ item, categoryId: category.id })))
    .filter(({ item }) => item.isPopular)
    .slice(0, 6)

  return (
    <section
      id="popular"
      className="relative overflow-hidden border-b border-[#c83228]/35 py-14 sm:py-18 lg:py-24"
      style={{
        backgroundColor: '#260d0b',
        backgroundImage: 'radial-gradient(ellipse 70% 36% at 50% 8%, rgba(200,50,40,.16), transparent 72%), linear-gradient(90deg, #220c0b 0%, #3a100d 50%, #220c0b 100%)',
        color: 'var(--customer-text)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-12 lg:flex-row lg:items-end lg:gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10 bg-[#c83228]" />
              <span className="text-xs font-semibold uppercase tracking-[0.4em] text-white/75">
                {t('popular.eyebrow')}
              </span>
            </div>
            <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
              {t('popular.title_pre')}
              <span className="italic text-[#c83228]"> {t('popular.title_accent')}</span>
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-white/65 lg:mb-1 lg:whitespace-nowrap">
            {t('popular.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularItems.map(({ item }) => {
            const minPrice = item.price ?? Math.min(...(item.variants?.map((v) => v.price) ?? [0]))
            const isDishAsset = item.image?.startsWith('/dishes/') ?? false
            const isTransparentDishAsset = item.image?.startsWith('/dishes/japa-pdf/normalized/') ?? false

            return (
              <a
                key={item.id}
                href="#menu"
                className="group relative aspect-[4/5] overflow-hidden border shadow-[0_24px_55px_rgba(0,0,0,.38)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(0,0,0,.52)]"
                style={{
                  borderRadius: '12px',
                  borderColor: 'rgba(200,50,40,.55)',
                  backgroundColor: '#2c0d0a',
                  backgroundImage: 'radial-gradient(ellipse at 50% 25%, rgba(200,50,40,.25) 0%, transparent 46%), linear-gradient(155deg, #5a2118 0%, #35110e 48%, #1b0807 100%)',
                }}
              >
                <div
                  className="absolute inset-0 opacity-55"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 18% 12%, rgba(255,255,255,.07), transparent 30%), radial-gradient(circle at 82% 42%, rgba(200,50,40,.12), transparent 34%)',
                  }}
                />
                <div className="absolute inset-x-[14%] top-[49%] h-[11%] rounded-full bg-black/45 blur-2xl" />

                {item.image && (
                  <NormalizedDishImage
                    src={item.image}
                    alt={item.name}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    normalize={isDishAsset && !isTransparentDishAsset}
                    className={`${isDishAsset ? `object-contain px-7 pb-[34%] pt-12 ${isTransparentDishAsset ? '' : 'mix-blend-screen saturate-125 contrast-110'} drop-shadow-[0_22px_24px_rgba(0,0,0,.65)]` : 'object-cover'} relative z-10 transition-transform duration-700 group-hover:scale-[1.035]`}
                  />
                )}

                <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(18,4,3,.01)_0%,rgba(18,4,3,.05)_43%,rgba(30,8,6,.72)_66%,#190706_100%)]" />
                <div className="absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#c83228]/70 to-transparent" />

                <div className="absolute left-4 top-4 z-20">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c83228] px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                    <FlameIcon className="w-3 h-3" />
                    {t('tag.popular')}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-6">
                  <div className="mb-2 font-mono text-xs text-white/65">#{item.number}</div>
                  <h3 className="mb-2 font-display text-xl font-bold leading-tight text-white">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="mb-4 line-clamp-2 text-sm text-white/65">
                      {item.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xl font-bold tabular-nums text-[#c83228]">
                      {t('popular.from')} {formatCurrency(minPrice, store?.currency ?? 'VND', locale)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-white/75 transition-all group-hover:gap-2 group-hover:text-[#c83228]">
                      <span>{t('popular.order')}</span>
                      <ArrowRightIcon className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
