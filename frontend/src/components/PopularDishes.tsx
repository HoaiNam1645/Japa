'use client'

import { useMenuCategories } from '@/lib/menuApi'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import { getMenuCategoryVisual } from '@/data/menuVisuals'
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
    <section id="popular" className="py-14 sm:py-18 lg:py-24 relative overflow-hidden border-b border-gold/15" style={{ backgroundColor: '#1a0906', color: 'var(--customer-text)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10 bg-gold" />
              <span className="text-gold text-xs tracking-[0.4em] uppercase font-semibold">
                {t('popular.eyebrow')}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-parchment leading-tight">
              {t('popular.title_pre')}
              <span className="text-gold italic"> {t('popular.title_accent')}</span>
            </h2>
          </div>
          <p className="text-parchment/60 max-w-md text-base">
            {t('popular.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularItems.map(({ item, categoryId }) => {
            const minPrice = item.price ?? Math.min(...(item.variants?.map((v) => v.price) ?? [0]))
            const visual = getMenuCategoryVisual(categoryId)
            const isDishAsset = item.image?.startsWith('/dishes/') ?? false
            const isTransparentDishAsset = item.image?.startsWith('/dishes/japa-pdf/normalized/') ?? false

            return (
              <a
                key={item.id}
                href="#menu"
                className="group relative aspect-[4/5] overflow-hidden border shadow-[0_24px_55px_rgba(0,0,0,.38)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(0,0,0,.52)]"
                style={{
                  borderRadius: '12px',
                  borderColor: `${visual.accent}55`,
                  backgroundColor: '#120806',
                  backgroundImage: `radial-gradient(ellipse at 50% 28%, ${visual.accent}22 0%, transparent 43%), linear-gradient(155deg, #42200f 0%, #251108 46%, #0d0604 100%)`,
                }}
              >
                <div
                  className="absolute inset-0 opacity-55"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 18% 12%, rgba(219,154,61,.08), transparent 30%), radial-gradient(circle at 82% 42%, rgba(255,211,145,.035), transparent 34%)',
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

                <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(7,3,2,.03)_0%,rgba(7,3,2,.08)_43%,rgba(15,6,4,.82)_66%,#0d0503_100%)]" />
                <div className="absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

                <div className="absolute left-4 top-4 z-20">
                  <span className="inline-flex items-center gap-1.5 bg-amber text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                    <FlameIcon className="w-3 h-3" />
                    {t('tag.popular')}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-6">
                  <div className="text-gold text-xs font-mono mb-2">#{item.number}</div>
                  <h3 className="font-display font-bold text-xl text-parchment leading-tight mb-2">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-parchment/70 mb-4 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gold font-sans font-bold text-xl tabular-nums">
                      {t('popular.from')} {formatCurrency(minPrice, store?.currency ?? 'VND', locale)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-parchment/80 text-xs group-hover:text-gold group-hover:gap-2 transition-all">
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
