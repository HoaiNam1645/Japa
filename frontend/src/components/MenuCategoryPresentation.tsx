'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import type { MenuItem } from '@/types'
import { PlusIcon } from './Icons'
import NormalizedDishImage from './NormalizedDishImage'
import InteractiveMenuPage from './InteractiveMenuPage'
import WagyuText from './WagyuText'

type LayoutMode = 'editorial' | 'catalog' | 'plates' | 'beverages'

function getLayoutMode(categoryId?: string): LayoutMode {
  if (!categoryId) return 'catalog'
  if (/(mocktail|tra-soda|bia|sake|ruou|drink|beverage|cocktail)/.test(categoryId)) return 'beverages'
  if (/(gunkan|nigiri|maki|cuon|xien)/.test(categoryId)) return 'catalog'
  if (/(bowl|salad|my-com|nuong|wagyu|trang-mieng)/.test(categoryId)) return 'plates'
  return 'editorial'
}

function DishVisual({ item, className = '' }: { item: MenuItem; className?: string }) {
  if (!item.image) {
    return (
      <div className={`relative grid place-items-center ${className}`}>
        <span className="font-display text-5xl text-[#c83228]/35">JAPA</span>
      </div>
    )
  }

  const isPhoto = item.image.startsWith('/dishes/japa-upload/photos/')
  const isCutout = item.image.startsWith('/dishes/') && !isPhoto
  const isStandardized = item.image.startsWith('/dishes/japa-pdf/latest/')
    || item.image.startsWith('/dishes/japa-pdf/new/')
    || item.image.startsWith('/dishes/japa-pdf/normalized/')
  const isTransparent = item.image.startsWith('/dishes/japa-pdf/normalized/')

  return (
    <div className={`group/visual relative overflow-hidden ${className}`}>
      {isCutout && (
        <>
          <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(ellipse,rgba(255,255,255,.07),transparent_68%)] blur-2xl" />
          <div className="absolute inset-x-[16%] bottom-[7%] h-[12%] rounded-full bg-black/55 blur-2xl" />
        </>
      )}
      <NormalizedDishImage
        src={item.image}
        alt={item.name}
        sizes="(max-width: 768px) 100vw, 58vw"
        normalize={isCutout && !isStandardized}
        className={`${isPhoto ? 'object-cover' : `object-contain ${isTransparent ? '' : 'mix-blend-screen saturate-125 contrast-110'} drop-shadow-[0_22px_24px_rgba(0,0,0,.68)]`} transition-transform duration-700 group-hover/visual:scale-[1.025]`}
      />
    </div>
  )
}

function DishOrder({ item, compact = false, categoryView = false }: { item: MenuItem; compact?: boolean; categoryView?: boolean }) {
  const { addItem } = useCart()
  const { t, locale } = useI18n()
  const { store } = useStoreSettings()
  const [selectedVariant, setSelectedVariant] = useState(0)
  const activeVariant = item.variants?.[selectedVariant]
  const price = activeVariant?.price ?? item.price
  const priceSize = categoryView
    ? compact ? 'text-[19px] sm:text-xl' : 'text-xl sm:text-3xl'
    : compact ? 'text-xl' : 'text-2xl sm:text-3xl'

  function handleAdd() {
    addItem({
      menuItemId: item.id,
      name: item.name,
      variantLabel: activeVariant?.label,
      price: price!,
      image: item.image,
      dishId: item.dishId,
      optionId: activeVariant ? item.optionId : undefined,
      valueId: activeVariant?.valueId,
    })
  }

  return (
    <div className="mt-4">
      {item.variants && item.variants.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {item.variants.map((variant, index) => (
            <button
              key={variant.label}
              type="button"
              onClick={() => setSelectedVariant(index)}
              className={`border px-2.5 py-1 text-[11px] transition-colors ${selectedVariant === index ? 'border-[#c83228] bg-[#c83228] text-white' : 'border-[#c83228]/45 bg-white/[.03] text-white/65 hover:border-[#c83228] hover:text-white'}`}
            >
              {variant.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3">
        {price ? (
          <span className={`${priceSize} whitespace-nowrap font-display font-semibold text-[#c83228]`}>
            {formatCurrency(price, store?.currency ?? 'VND', locale)}
          </span>
        ) : <span />}
        <button
          type="button"
          onClick={handleAdd}
          aria-label={`${item.name} — ${t('menu.add_to_cart_aria_suffix')}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#c83228]/70 text-white transition-colors hover:border-[#c83228] hover:bg-[#c83228]"
        >
          <PlusIcon className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}

function EditorialLayout({ items, categoryView = false }: { items: MenuItem[]; categoryView?: boolean }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -right-4 top-0 hidden font-display text-[160px] leading-none text-[#c83228]/10 lg:block">
        MENU
      </div>
      {items.map((item, index) => {
        const reverse = index % 2 === 1
        return (
          <article
            key={item.id}
            className="relative grid min-h-[360px] items-center border-b border-[#c83228]/30 py-8 sm:py-12 lg:grid-cols-12 lg:gap-8 lg:py-14"
          >
            <div className="mb-3 flex items-center gap-3 px-3 text-[10px] font-bold uppercase tracking-[0.28em] text-white/80 sm:px-8 lg:hidden">
              <span className="h-px w-8 bg-white/55" />
              JAPA · {String(item.number).padStart(2, '0')}
            </div>
            <DishVisual
              item={item}
              className={`aspect-[16/10] lg:col-span-7 lg:row-start-1 ${reverse ? 'lg:col-start-6' : 'lg:col-start-1'}`}
            />
            <div className={`relative z-10 mt-3 px-3 sm:px-8 lg:row-start-1 lg:mt-0 lg:px-0 ${reverse ? 'lg:col-span-5 lg:col-start-1 lg:pr-10' : 'lg:col-span-5 lg:col-start-8 lg:pl-10'}`}>
              <div className="hidden items-center gap-3 text-[10px] font-bold uppercase tracking-[0.28em] text-white/80 lg:flex">
                <span className="h-px w-8 bg-white/55" />
                JAPA · {String(item.number).padStart(2, '0')}
              </div>
              <h4 className={`font-display font-semibold leading-[1.08] text-white lg:mt-4 ${categoryView ? 'text-[26px] sm:text-4xl' : 'text-3xl sm:text-4xl'}`}>
                <WagyuText text={item.name} />
              </h4>
              {item.description && (
                <p className="mt-3 max-w-md text-sm leading-7 text-white/52 sm:text-base">
                  {item.description}
                </p>
              )}
              <DishOrder item={item} categoryView={categoryView} />
            </div>
          </article>
        )
      })}
    </div>
  )
}

function CatalogLayout({ items, categoryView = false }: { items: MenuItem[]; categoryView?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(item => (
        <article key={item.id} className="relative border-t border-[#c83228]/45 pt-4">
          <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-white/75">
            <span>JAPA menu</span>
            <span>{String(item.number).padStart(2, '0')}</span>
          </div>
          <DishVisual item={item} className="aspect-[4/3]" />
          <h4 className={`mt-4 font-display font-semibold leading-tight text-white ${categoryView ? 'text-[22px] sm:text-2xl' : 'text-2xl'}`}><WagyuText text={item.name} /></h4>
          {item.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/48">{item.description}</p>}
          <DishOrder item={item} compact categoryView={categoryView} />
        </article>
      ))}
    </div>
  )
}

function PlatesLayout({ items, categoryView = false }: { items: MenuItem[]; categoryView?: boolean }) {
  return (
    <div className="grid gap-x-10 gap-y-14 lg:grid-cols-2">
      {items.map((item, index) => (
        <article key={item.id} className={index % 3 === 0 ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10' : ''}>
          <DishVisual item={item} className={`${index % 3 === 0 ? 'aspect-[16/8] lg:col-span-8' : 'aspect-[16/10]'}`} />
          <div className={`${index % 3 === 0 ? 'lg:col-span-4' : ''} mt-4 border-l border-[#c83228]/50 pl-5 lg:mt-0`}>
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/75">Dish {String(item.number).padStart(2, '0')}</span>
            <h4 className={`mt-2 font-display font-semibold text-white ${categoryView ? 'text-[26px] sm:text-3xl' : 'text-3xl'}`}><WagyuText text={item.name} /></h4>
            {item.description && <p className="mt-2 text-sm leading-7 text-white/50">{item.description}</p>}
            <DishOrder item={item} categoryView={categoryView} />
          </div>
        </article>
      ))}
    </div>
  )
}

function BeverageLayout({ items, categoryView = false }: { items: MenuItem[]; categoryView?: boolean }) {
  return (
    <div className="divide-y divide-[#c83228]/30 border-y border-[#c83228]/40">
      {items.map(item => (
        <article key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 py-5 sm:grid-cols-[90px_minmax(0,1fr)_auto] sm:py-6">
          <DishVisual item={item} className="hidden aspect-square sm:block" />
          <div>
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/70">No. {String(item.number).padStart(2, '0')}</span>
            <h4 className={`mt-1 font-display font-semibold text-white ${categoryView ? 'text-[22px] sm:text-2xl' : 'text-2xl'}`}><WagyuText text={item.name} /></h4>
            {item.description && <p className="mt-1 text-sm text-white/45">{item.description}</p>}
          </div>
          <DishOrder item={item} compact categoryView={categoryView} />
        </article>
      ))}
    </div>
  )
}

export default function MenuCategoryPresentation({ categoryId, items }: { categoryId?: string; items: MenuItem[] }) {
  if (categoryId === 'japa-pdf-khai-vi') return <InteractiveMenuPage items={items} />
  const mode = getLayoutMode(categoryId)
  const categoryView = Boolean(categoryId)
  if (mode === 'editorial') return <EditorialLayout items={items} categoryView={categoryView} />
  if (mode === 'plates') return <PlatesLayout items={items} categoryView={categoryView} />
  if (mode === 'beverages') return <BeverageLayout items={items} categoryView={categoryView} />
  return <CatalogLayout items={items} categoryView={categoryView} />
}
