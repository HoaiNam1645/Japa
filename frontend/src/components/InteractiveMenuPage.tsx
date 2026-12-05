'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import type { MenuItem } from '@/types'
import { PlusIcon } from './Icons'
import WagyuText from './WagyuText'

interface Hotspot {
  slug: string
  x: number
  y: number
  width: number
  height: number
}

// Coordinates are percentages of the original A4 menu page, so they remain
// aligned at every responsive size and zoom level.
const APPETIZER_HOTSPOTS: Hotspot[] = [
  { slug: 'japa-pdf-khai-vi-4-4', x: 2.2, y: 31.1, width: 30.5, height: 5.4 },
  { slug: 'japa-pdf-khai-vi-2-2', x: 2.2, y: 36.7, width: 30.5, height: 5.2 },
  { slug: 'japa-pdf-khai-vi-6-6', x: 2.2, y: 42.1, width: 30.5, height: 5.2 },
  { slug: 'japa-pdf-khai-vi-3-3', x: 2.2, y: 47.5, width: 31.5, height: 19.2 },
  { slug: 'japa-pdf-khai-vi-5-muc-chien-mam', x: 1.5, y: 68.3, width: 28.5, height: 24.2 },
  { slug: 'japa-pdf-khai-vi-1-1', x: 49.6, y: 3.7, width: 48.2, height: 19.4 },
  { slug: 'japa-pdf-khai-vi-5-5', x: 54.2, y: 23.6, width: 43.7, height: 24.8 },
  { slug: 'japa-pdf-khai-vi-8-8', x: 53.7, y: 49.0, width: 44.2, height: 25.8 },
  { slug: 'japa-pdf-khai-vi-11b-12', x: 28.0, y: 75.0, width: 25.4, height: 5.8 },
  { slug: 'japa-pdf-khai-vi-10-kim-chi', x: 28.0, y: 80.8, width: 25.4, height: 4.8 },
  { slug: 'japa-pdf-khai-vi-9-9', x: 28.0, y: 85.5, width: 25.4, height: 5.3 },
  { slug: 'japa-pdf-khai-vi-10-10', x: 53.7, y: 76.7, width: 44.2, height: 8.0 },
  { slug: 'japa-pdf-khai-vi-7-7', x: 53.7, y: 84.7, width: 44.2, height: 8.0 },
]

export default function InteractiveMenuPage({ items }: { items: MenuItem[] }) {
  const { addItem } = useCart()
  const { locale } = useI18n()
  const { store } = useStoreSettings()
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [selectedVariant, setSelectedVariant] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [showAreas, setShowAreas] = useState(false)
  const [mounted, setMounted] = useState(false)

  const itemsBySlug = useMemo(() => new Map(items.map(item => [item.id, item])), [items])
  const mappedHotspots = APPETIZER_HOTSPOTS.flatMap(hotspot => {
    const item = itemsBySlug.get(hotspot.slug)
    return item ? [{ hotspot, item }] : []
  })
  const activeVariant = selectedItem?.variants?.[selectedVariant]
  const price = activeVariant?.price ?? selectedItem?.price

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!selectedItem) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedItem(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedItem])

  function openItem(item: MenuItem) {
    setSelectedItem(item)
    setSelectedVariant(0)
    setQuantity(1)
  }

  async function handleAdd() {
    if (!selectedItem || !price) return
    await addItem({
      menuItemId: selectedItem.id,
      name: selectedItem.name,
      variantLabel: activeVariant?.label,
      price,
      quantity,
      image: selectedItem.image,
      dishId: selectedItem.dishId,
      optionId: activeVariant ? selectedItem.optionId : undefined,
      valueId: activeVariant?.valueId,
    })
    setSelectedItem(null)
  }

  return (
    <div className="mx-auto max-w-[980px]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-white">Menu tương tác</p>
          <p className="mt-1 text-xs text-white/52">Chạm dấu + trên trang để chọn đúng món</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAreas(current => !current)}
          className="rounded-full border border-[#c83228]/65 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#c83228] hover:bg-[#c83228]/10"
          aria-pressed={showAreas}
        >
          {showAreas ? 'Ẩn vùng chọn' : 'Hiện vùng chọn'}
        </button>
      </div>

      <div className="relative mx-auto aspect-[1820/2574] w-full overflow-hidden bg-black shadow-[0_30px_80px_rgba(0,0,0,.55)] ring-1 ring-white/14">
        <Image
          src="/menu/interactive-pages/page-03.webp"
          alt="Trang menu khai vị JAPA"
          fill
          sizes="(max-width: 1024px) 100vw, 980px"
          className="object-contain"
        />

        {mappedHotspots.map(({ hotspot, item }) => (
          <button
            key={hotspot.slug}
            type="button"
            onClick={() => openItem(item)}
            aria-label={`Chọn món ${item.name}`}
            className={`group absolute z-10 border transition duration-200 focus:outline-none focus-visible:border-[#c83228] focus-visible:bg-[#c83228]/12 ${showAreas ? 'border-[#c83228]/55 bg-[#c83228]/[.055]' : 'border-transparent bg-transparent hover:border-[#c83228]/60 hover:bg-[#c83228]/[.06]'}`}
            style={{
              left: `${hotspot.x}%`,
              top: `${hotspot.y}%`,
              width: `${hotspot.width}%`,
              height: `${hotspot.height}%`,
            }}
          >
            <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full border border-white/55 bg-[#c83228] text-white shadow-[0_4px_12px_rgba(0,0,0,.55)] sm:right-2 sm:top-2 sm:h-8 sm:w-8">
              <PlusIcon className="h-3 w-3 sm:h-4 sm:w-4" strokeWidth={2.3} />
            </span>
            <span className="sr-only">{item.name}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-white/45">
        Giá và tình trạng món được lấy trực tiếp từ hệ thống đặt hàng JAPA.
      </p>

      {mounted && selectedItem && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/72 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={() => setSelectedItem(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.name}
            className="menu-background relative w-full max-w-lg rounded-t-[24px] border border-white/15 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_30px_100px_rgba(0,0,0,.75)] sm:rounded-[20px] sm:p-7"
            onMouseDown={event => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xl text-white/70 hover:border-[#c83228] hover:text-white"
              aria-label="Đóng"
            >
              ×
            </button>

            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c83228]">Món đã chọn</p>
            <h4 className="mt-2 pr-12 font-display text-3xl font-semibold text-white"><WagyuText text={selectedItem.name} /></h4>
            {selectedItem.description && <p className="mt-2 text-sm leading-6 text-white/55">{selectedItem.description}</p>}

            {selectedItem.variants && selectedItem.variants.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {selectedItem.variants.map((variant, index) => (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedVariant(index)}
                    className={`border px-3 py-2 text-xs font-semibold transition ${selectedVariant === index ? 'border-[#c83228] bg-[#c83228] text-white' : 'border-white/20 text-white/65 hover:border-[#c83228]'}`}
                  >
                    {variant.label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-4 border-y border-white/10 py-4">
              <span className="font-display text-2xl font-semibold text-[#c83228]">
                {price ? formatCurrency(price, store?.currency ?? 'VND', locale) : '—'}
              </span>
              <div className="flex items-center rounded-full border border-white/20">
                <button type="button" onClick={() => setQuantity(value => Math.max(1, value - 1))} className="h-10 w-10 text-xl text-white/75" aria-label="Giảm số lượng">−</button>
                <span className="min-w-8 text-center text-sm font-bold text-white">{quantity}</span>
                <button type="button" onClick={() => setQuantity(value => Math.min(20, value + 1))} className="h-10 w-10 text-xl text-white/75" aria-label="Tăng số lượng">+</button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!price}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c83228] px-5 text-sm font-bold text-white transition hover:brightness-110 active:scale-[.99] disabled:opacity-40"
            >
              <PlusIcon className="h-4 w-4" strokeWidth={2.4} />
              Thêm {quantity} món vào giỏ
            </button>
          </section>
        </div>,
        document.body,
      )}
    </div>
  )
}
