'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import type { MenuItem } from '@/types'
import { PlusIcon, FlameIcon, LeafIcon } from './Icons'
import NormalizedDishImage from './NormalizedDishImage'

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const { addItem } = useCart()
  const { t, locale } = useI18n()
  const { store } = useStoreSettings()
  const [selectedVariant, setSelectedVariant] = useState(0)

  const hasVariants = item.variants && item.variants.length > 0
  const activeVariant = hasVariants ? item.variants![selectedVariant] : null
  const displayPrice = activeVariant?.price ?? item.price
  // Mọi ảnh upload vào kho món nội bộ đều đi qua cùng bộ căn chỉnh tự động.
  const isDishPhoto = item.image?.startsWith('/dishes/japa-upload/photos/') ?? false
  const isCutoutImage = (item.image?.startsWith('/dishes/') ?? false) && !isDishPhoto
  const isPdfImage = item.image?.startsWith('/dishes/japa-pdf/')
  const isStandardizedPdfImage = item.image?.startsWith('/dishes/japa-pdf/latest/')
    || item.image?.startsWith('/dishes/japa-pdf/new/')
  const addLabel = locale === 'vi' ? 'Thêm món' : t('menu.add_to_cart')

  function handleAdd() {
    addItem({
      menuItemId:   item.id,
      name:         item.name,
      variantLabel: activeVariant?.label,
      price:        displayPrice!,
      image:        item.image,
      dishId:       item.dishId,
      optionId:     activeVariant ? item.optionId : undefined,
      valueId:      activeVariant?.valueId,
    })
  }

  return (
    <article
      className="group overflow-hidden border hover:shadow-2xl hover:shadow-black/55 transition-all duration-300 flex flex-col"
      style={{ borderRadius: '10px', borderColor: 'rgba(218,154,61,.38)', background: 'linear-gradient(145deg, #1d0e09 0%, #100806 100%)' }}
    >
      {/* Image */}
      <div
        className="relative aspect-[16/10] overflow-hidden"
        style={{
          background: isCutoutImage
            ? 'radial-gradient(ellipse at 50% 18%, rgba(227,151,69,.2), transparent 40%), linear-gradient(180deg, #4b230f 0%, #321509 58%, #1d0d07 100%)'
            : '#24120e',
        }}
      >
        {isCutoutImage && (
          <>
            <div
              className="absolute inset-0 opacity-70"
              style={{
                backgroundImage: 'radial-gradient(circle at 20% 15%, rgba(255,205,135,.07), transparent 32%), radial-gradient(circle at 78% 38%, rgba(255,188,104,.035), transparent 36%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, rgba(20,7,3,.32), transparent 24%, transparent 76%, rgba(20,7,3,.28)), linear-gradient(180deg, rgba(255,188,104,.08), transparent 40%, rgba(10,4,2,.22))' }}
            />
            <div className="absolute inset-x-[17%] bottom-[5%] h-[16%] rounded-full bg-black/40 blur-xl" />
          </>
        )}
        {item.image && (
          <NormalizedDishImage
            src={item.image}
            alt={item.name}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            normalize={isCutoutImage && !isStandardizedPdfImage}
            className={`${isCutoutImage ? `object-contain ${isPdfImage ? 'mix-blend-screen saturate-125 contrast-110' : 'drop-shadow-[0_16px_20px_rgba(0,0,0,0.62)]'}` : `object-cover ${isDishPhoto ? 'object-[center_56%]' : ''} group-hover:scale-[1.035]`} transition-transform duration-500 relative z-10`}
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 z-20">
          {item.isPopular && (
            <span className="inline-flex items-center gap-1 bg-amber text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg">
              <FlameIcon className="w-3 h-3" />
              {t('tag.popular')}
            </span>
          )}
          {item.isVegan && (
            <span className="inline-flex items-center gap-1 bg-bamboo text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg">
              <LeafIcon className="w-3 h-3" />
              {t('tag.vegan')}
            </span>
          )}
          {!item.isVegan && item.isVegetarian && (
            <span className="inline-flex items-center gap-1 bg-bamboo/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg">
              <LeafIcon className="w-3 h-3" />
              {t('tag.vegetarian')}
            </span>
          )}
        </div>

        {/* Number badge */}
        <div className="absolute top-3 right-3 bg-wood-dark/90 text-gold text-xs font-mono font-semibold px-2.5 py-1 rounded-full z-20">
          #{item.number}
        </div>

      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col min-h-[168px]">
        <div className="mb-2">
          <h3 className="font-display font-bold text-parchment text-lg leading-tight">
            {item.name}
            {item.tag && (
              <span className="ml-2 text-xs font-normal text-parchment/45">· {item.tag}</span>
            )}
          </h3>
        </div>

        {item.description && (
          <p className="text-parchment/58 text-sm leading-relaxed mb-4 flex-1 line-clamp-2">
            {item.description}
          </p>
        )}

        {hasVariants && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.variants!.map((v, i) => (
              <button
                key={v.label}
                onClick={() => setSelectedVariant(i)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  selectedVariant === i
                    ? 'bg-gold text-wood-dark border-gold font-semibold'
                    : 'border-gold/25 text-parchment/65 hover:border-gold/60 customer-field'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-gold/10 pt-4">
          {displayPrice ? (
            <span className="font-sans text-gold font-bold text-xl whitespace-nowrap tabular-nums">
              {formatCurrency(displayPrice, store?.currency ?? 'VND', locale)}
            </span>
          ) : <span />}
          <button
            onClick={handleAdd}
            aria-label={`${item.name} — ${t('menu.add_to_cart_aria_suffix')}`}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gold/55 px-4 text-sm font-semibold text-parchment transition-all hover:border-gold hover:bg-gold hover:text-wood-dark active:scale-95"
          >
            <span>{addLabel}</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-wood-dark">
              <PlusIcon className="h-3 w-3" strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}
