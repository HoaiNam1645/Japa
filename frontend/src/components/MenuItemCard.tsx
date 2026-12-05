'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import type { MenuItem } from '@/types'
import { PlusIcon, FlameIcon, LeafIcon } from './Icons'
import NormalizedDishImage from './NormalizedDishImage'
import WagyuText from './WagyuText'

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
    || item.image?.startsWith('/dishes/japa-pdf/normalized/')
  const isTransparentPdfImage = item.image?.startsWith('/dishes/japa-pdf/normalized/')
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
      className="group relative flex flex-col overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(0,0,0,.58)]"
      style={{
        borderRadius: '14px',
        borderColor: 'rgba(255,255,255,.16)',
        background: 'linear-gradient(180deg, #0b0b0b 0%, #0b0b0b 52%, #21100f 82%, #391606 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06), 0 14px 35px rgba(0,0,0,.32)',
      }}
    >
      {/* Card header: identity is separated from both the image and the content. */}
      <div className="flex min-h-11 items-center justify-between border-b border-gold/20 bg-black/15 px-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-5 bg-gold/70" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-parchment/48">
            JAPA selection
          </span>
        </div>
        <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-gold">
          NO. {String(item.number).padStart(2, '0')}
        </span>
      </div>

      {/* Recessed image stage */}
      <div
        className="relative m-3 mb-0 aspect-[16/9] overflow-hidden border sm:m-4 sm:mb-0"
        style={{
          borderRadius: '9px',
          borderColor: 'rgba(255,255,255,.12)',
          background: isCutoutImage
            ? 'radial-gradient(ellipse at 50% 20%, rgba(200,50,40,.14), transparent 43%), linear-gradient(180deg, #0b0b0b 0%, #21100f 70%, #391606 100%)'
            : '#0b0b0b',
          boxShadow: 'inset 0 0 38px rgba(7,2,1,.36), 0 8px 22px rgba(0,0,0,.2)',
        }}
      >
        {isCutoutImage && (
          <>
            <div
              className="absolute inset-0 opacity-70"
              style={{
                backgroundImage: 'radial-gradient(circle at 20% 15%, rgba(255,255,255,.055), transparent 32%), radial-gradient(circle at 78% 38%, rgba(200,50,40,.06), transparent 36%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.32), transparent 24%, transparent 76%, rgba(0,0,0,.28)), linear-gradient(180deg, rgba(255,255,255,.04), transparent 40%, rgba(0,0,0,.22))' }}
            />
            <div className="absolute inset-x-[15%] bottom-[4%] h-[15%] rounded-full bg-black/38 blur-xl" />
            <div className="absolute left-2 top-2 h-5 w-5 border-l border-t border-gold/30" />
            <div className="absolute bottom-2 right-2 h-5 w-5 border-b border-r border-gold/30" />
          </>
        )}
        {item.image && (
          <NormalizedDishImage
            src={item.image}
            alt={item.name}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            normalize={isCutoutImage && !isStandardizedPdfImage}
            className={`${isCutoutImage ? `object-contain ${isPdfImage && !isTransparentPdfImage ? 'mix-blend-screen saturate-125 contrast-110' : 'drop-shadow-[0_16px_20px_rgba(0,0,0,0.62)]'}` : `object-cover ${isDishPhoto ? 'object-[center_56%]' : ''} group-hover:scale-[1.035]`} transition-transform duration-500 relative z-10`}
          />
        )}

        <div className="absolute left-3 top-3 z-20 flex gap-1.5">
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

      </div>

      {/* Dish information */}
      <div className="flex min-h-[116px] flex-1 flex-col px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-start gap-3">
          <span className="mt-[13px] h-px w-5 shrink-0 bg-gold/65" />
          <h3 className="font-display text-xl font-semibold leading-tight text-parchment">
            <WagyuText text={item.name} />
            {item.tag && (
              <span className="ml-2 text-xs font-normal text-parchment/45">· {item.tag}</span>
            )}
          </h3>
        </div>

        {item.description && (
          <p className="mt-2 line-clamp-2 pl-8 text-sm leading-relaxed text-parchment/55">
            {item.description}
          </p>
        )}

        {hasVariants && (
          <div className="mt-4 flex flex-wrap gap-1.5 pl-8">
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

      </div>

      {/* Purchase shelf */}
      <div
        className="mt-auto flex min-h-[74px] items-center justify-between gap-3 border-t border-gold/25 px-4 py-3.5 sm:px-5"
        style={{ background: 'linear-gradient(90deg, rgba(7,7,7,.84), rgba(33,16,15,.92))' }}
      >
        <div>
          <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-parchment/35">
            {locale === 'vi' ? 'Giá món' : 'Price'}
          </span>
          {displayPrice ? (
            <span className="whitespace-nowrap font-sans text-xl font-bold tabular-nums text-[#c83228]">
              {formatCurrency(displayPrice, store?.currency ?? 'VND', locale)}
            </span>
          ) : <span />}
        </div>
          <button
            onClick={handleAdd}
            aria-label={`${item.name} — ${t('menu.add_to_cart_aria_suffix')}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-gold/60 bg-gold/[.06] px-4 text-sm font-semibold text-parchment transition-all hover:border-gold hover:bg-gold hover:text-wood-dark active:scale-95"
          >
            <span>{addLabel}</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-wood-dark">
              <PlusIcon className="h-3 w-3" strokeWidth={2.5} />
            </span>
          </button>
      </div>
    </article>
  )
}
