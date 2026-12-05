'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useMenuCategories } from '@/lib/menuApi'
import { useStoreSettings } from '@/lib/storeApi'
import type { MenuCategory, MenuItem } from '@/types'
import { ChevronRightIcon, PlusIcon, ShoppingBagIcon, XIcon } from './Icons'
import WagyuText from './WagyuText'

interface PdfPage {
  number: number
  categoryIds: string[]
  src?: string
  width?: number
  height?: number
}

const PDF_PAGES: PdfPage[] = [
  { number: 1, categoryIds: [], src: '/japa-menu-cover-2026.jpg', width: 1414, height: 2000 },
  { number: 3, categoryIds: ['japa-pdf-khai-vi'] },
  { number: 4, categoryIds: ['japa-pdf-sashimi'] },
  { number: 5, categoryIds: ['japa-pdf-sashimi'] },
  { number: 6, categoryIds: ['japa-pdf-set-sashimi'] },
  { number: 7, categoryIds: ['japa-pdf-set-sashimi'] },
  { number: 8, categoryIds: ['japa-pdf-combo-sushi'] },
  { number: 9, categoryIds: ['japa-pdf-bowl'] },
  { number: 10, categoryIds: ['japa-pdf-cuon-chien', 'japa-pdf-cuon-inside'] },
  { number: 11, categoryIds: ['japa-pdf-gunkan'] },
  { number: 12, categoryIds: ['japa-pdf-nigiri'] },
  { number: 13, categoryIds: ['japa-pdf-maki'] },
  { number: 14, categoryIds: ['japa-pdf-wagyu'] },
  { number: 15, categoryIds: ['japa-pdf-nuong-tai-ban'] },
  { number: 16, categoryIds: ['japa-pdf-lau'] },
  { number: 17, categoryIds: ['japa-pdf-mon-nhau'] },
  { number: 18, categoryIds: ['japa-pdf-xien-nuong'] },
  { number: 19, categoryIds: ['japa-pdf-salad'] },
  { number: 20, categoryIds: ['japa-pdf-my-com'] },
  { number: 21, categoryIds: ['japa-pdf-trang-mieng'] },
  { number: 22, categoryIds: ['japa-pdf-cocktail', 'japa-pdf-mocktail', 'japa-pdf-tra-soda'] },
  { number: 23, categoryIds: ['japa-pdf-bia', 'japa-pdf-nuoc-lon'] },
  { number: 24, categoryIds: ['japa-pdf-wine', 'japa-pdf-sake'] },
  { number: 25, categoryIds: [] },
]

function pageFile(number: number) {
  return `/menu/category-backgrounds/page-${String(number).padStart(2, '0')}.webp`
}

function pageSource(page: PdfPage) {
  return page.src ?? pageFile(page.number)
}

function itemPrice(item: MenuItem) {
  return item.price ?? item.variants?.[0]?.price
}

export default function MenuSection() {
  const categories = useMenuCategories()
  const { locale, t, tCategory } = useI18n()
  const { store } = useStoreSettings()
  const { addItem, closeCart, itemCount, openCart } = useCart()
  const [mounted, setMounted] = useState(false)
  const [orderOpen, setOrderOpen] = useState(false)
  const [activeCategoryId, setActiveCategoryId] = useState('')
  const [activePageIndex, setActivePageIndex] = useState(0)
  const [zoomPage, setZoomPage] = useState<number | null>(null)
  const [zoomScale, setZoomScale] = useState(1)
  const [addedKey, setAddedKey] = useState('')
  const swipeStartX = useRef<number | null>(null)
  const didSwipe = useRef(false)
  const pinchStartDistance = useRef<number | null>(null)
  const pinchStartScale = useRef(1)

  const categoriesById = useMemo(
    () => new Map(categories.map(category => [category.id, category])),
    [categories],
  )
  const activeCategory = categoriesById.get(activeCategoryId) ?? categories[0]
  const currency = store?.currency ?? 'VND'

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!orderOpen && zoomPage === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOrderOpen(false)
        setZoomPage(null)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [orderOpen, zoomPage])

  useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (orderOpen || zoomPage !== null) return
      if (event.key === 'ArrowLeft') setActivePageIndex(current => Math.max(0, current - 1))
      if (event.key === 'ArrowRight') setActivePageIndex(current => Math.min(PDF_PAGES.length - 1, current + 1))
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [orderOpen, zoomPage])

  const activePage = PDF_PAGES[activePageIndex]

  function showPreviousPage() {
    setActivePageIndex(current => Math.max(0, current - 1))
  }

  function showNextPage() {
    setActivePageIndex(current => Math.min(PDF_PAGES.length - 1, current + 1))
  }

  function openZoom(pageNumber: number) {
    setZoomScale(1)
    setZoomPage(pageNumber)
  }

  function touchDistance(touches: React.TouchList) {
    const x = touches[0].clientX - touches[1].clientX
    const y = touches[0].clientY - touches[1].clientY
    return Math.hypot(x, y)
  }

  function openOrderForm(categoryIds: string[]) {
    const firstAvailable = categoryIds.find(id => categoriesById.has(id)) ?? categories[0]?.id ?? ''
    setActiveCategoryId(firstAvailable)
    setAddedKey('')
    setOrderOpen(true)
  }

  async function addDish(item: MenuItem, variantIndex?: number) {
    const variant = variantIndex === undefined ? undefined : item.variants?.[variantIndex]
    const price = variant?.price ?? item.price
    if (!price) return
    const key = `${item.id}:${variant?.valueId ?? variantIndex ?? 'base'}`
    await addItem({
      menuItemId: item.id,
      name: item.name,
      variantLabel: variant?.label,
      price,
      quantity: 1,
      image: item.image,
      dishId: item.dishId,
      optionId: variant ? item.optionId : undefined,
      valueId: variant?.valueId,
    })
    closeCart()
    setAddedKey(key)
    window.setTimeout(() => setAddedKey(current => current === key ? '' : current), 1200)
  }

  function categoryNames(page: PdfPage) {
    const mapped = page.categoryIds
      .map(id => categoriesById.get(id))
      .filter((category): category is MenuCategory => Boolean(category))
      .map(category => tCategory(category.id, category.name))
    return mapped.length > 0 ? mapped.join(' · ') : t('xp.menu.all')
  }

  return (
    <section className="yen-surface min-h-screen bg-[#070707] text-white">
      <div className="mx-auto max-w-[900px]">
          <article className="border-b border-white/12 bg-black">
            <div className="flex items-center justify-between border-b border-white/8 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-white/48 sm:px-5">
              <span>JAPA Menu</span>
              <span className="flex items-center gap-3">
                <span className="normal-case tracking-normal text-white/60">{t('xp.menu.zoom_hint')}</span>
                <span>{activePageIndex + 1}/{PDF_PAGES.length}</span>
              </span>
            </div>

            <div
              className="relative flex touch-pan-y items-center justify-center overflow-hidden bg-black"
              onTouchStart={event => {
                didSwipe.current = false
                swipeStartX.current = event.touches[0]?.clientX ?? null
              }}
              onTouchEnd={event => {
                if (swipeStartX.current === null) return
                const delta = (event.changedTouches[0]?.clientX ?? swipeStartX.current) - swipeStartX.current
                if (Math.abs(delta) > 55) didSwipe.current = true
                if (delta > 55) showPreviousPage()
                if (delta < -55) showNextPage()
                swipeStartX.current = null
              }}
            >
              <button
                type="button"
                onClick={() => {
                  if (!didSwipe.current) openZoom(activePage.number)
                  didSwipe.current = false
                }}
                className="block w-full cursor-zoom-in text-left focus-visible:outline-offset-[-3px]"
                aria-label={`${t('xp.menu.zoom_page')} ${activePageIndex + 1}`}
              >
                <Image
                  key={activePage.number}
                  src={pageSource(activePage)}
                  alt={`Trang ${activePageIndex + 1} thực đơn JAPA — ${categoryNames(activePage)}`}
                  width={activePage.width ?? 1787}
                  height={activePage.height ?? 2527}
                  sizes="(max-width: 900px) 100vw, 900px"
                  className="h-auto w-full"
                  priority
                />
              </button>

              <button type="button" onClick={showPreviousPage} disabled={activePageIndex === 0} className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-sm transition hover:bg-[#c83228] disabled:pointer-events-none disabled:opacity-20 sm:left-4" aria-label="Previous page">
                <ChevronRightIcon className="h-5 w-5 rotate-180" />
              </button>
              <button type="button" onClick={showNextPage} disabled={activePageIndex === PDF_PAGES.length - 1} className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-sm transition hover:bg-[#c83228] disabled:pointer-events-none disabled:opacity-20 sm:right-4" aria-label="Next page">
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 bg-[#101010] px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white"><WagyuText text={categoryNames(activePage)} /></p>
                <p className="mt-1 text-xs text-white/48">{t('xp.menu.live_price')}</p>
              </div>
              <button
                type="button"
                onClick={() => openOrderForm(activePage.categoryIds)}
                disabled={categories.length === 0}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#e31c25] px-5 text-sm font-bold text-white transition hover:bg-[#c81720] disabled:opacity-40"
              >
                <PlusIcon className="h-4 w-4" strokeWidth={2.4} />
                {t('xp.menu.order')}
              </button>
            </div>
          </article>
      </div>

      {mounted && orderOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/78 sm:items-center sm:p-5" onMouseDown={() => setOrderOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={t('xp.menu.form_label')}
            className="flex max-h-[88svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] border border-white/12 bg-[#111] shadow-[0_30px_100px_rgba(0,0,0,.8)] sm:max-h-[82svh] sm:rounded-[20px]"
            onMouseDown={event => event.stopPropagation()}
          >
            <div className="shrink-0 border-b border-white/10 px-5 pb-4 pt-5 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="yen-kicker">{t('xp.menu.online_order')}</p>
                  <h2 className="yen-display mt-1 text-3xl text-white">{t('xp.menu.choose')}</h2>
                </div>
                <button type="button" onClick={() => setOrderOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/75 hover:border-[#e31c25] hover:text-white" aria-label={t('xp.menu.close_form')}>
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              <label className="mt-4 block text-xs font-bold uppercase tracking-[0.12em] text-white/55" htmlFor="pdf-order-category">{t('xp.menu.category')}</label>
              <select
                id="pdf-order-category"
                value={activeCategory?.id ?? ''}
                onChange={event => setActiveCategoryId(event.target.value)}
                className={`mt-2 min-h-12 w-full appearance-none rounded-lg border border-white/16 bg-[#080808] px-4 text-sm font-bold outline-none focus:border-[#e31c25] ${activeCategory?.id.includes('wagyu') ? 'text-[var(--wagyu-accent)]' : 'text-white'}`}
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id} className={category.id.includes('wagyu') ? 'text-[var(--wagyu-accent)]' : 'text-white'}>{tCategory(category.id, category.name)} · {category.items.length} {t('xp.menu.items')}</option>
                ))}
              </select>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2 sm:px-6">
              {activeCategory?.items.map(item => item.variants && item.variants.length > 0 ? (
                <div key={item.id} className="border-b border-white/10 py-4">
                  <p className="mb-2 text-sm font-bold text-white"><WagyuText text={item.name} /></p>
                  <div className="space-y-1">
                    {item.variants.map((variant, variantIndex) => {
                      const key = `${item.id}:${variant.valueId ?? variantIndex}`
                      return (
                        <button key={key} type="button" onClick={() => addDish(item, variantIndex)} className="flex min-h-11 w-full items-center justify-between gap-4 px-2 text-left transition hover:bg-white/[.05]">
                          <span className="text-sm text-white/65">{variant.label}</span>
                          <span className="flex shrink-0 items-center gap-3">
                            <strong className="text-sm text-[#ff554f]">{formatCurrency(variant.price, currency, locale)}</strong>
                            <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${addedKey === key ? 'border-green-500 bg-green-500 text-white' : 'border-[#e31c25] text-white'}`}>
                              {addedKey === key ? '✓' : <PlusIcon className="h-3.5 w-3.5" />}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <button key={item.id} type="button" onClick={() => addDish(item)} disabled={!itemPrice(item)} className="flex min-h-[60px] w-full items-center justify-between gap-4 border-b border-white/10 py-3 text-left transition hover:bg-white/[.04] disabled:opacity-45">
                  <span className="text-sm font-bold leading-5 text-white"><WagyuText text={item.name} /></span>
                  <span className="flex shrink-0 items-center gap-3">
                    <strong className="text-sm text-[#ff554f]">{itemPrice(item) ? formatCurrency(itemPrice(item)!, currency, locale) : '—'}</strong>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${addedKey === `${item.id}:base` ? 'border-green-500 bg-green-500 text-white' : 'border-[#e31c25] text-white'}`}>
                      {addedKey === `${item.id}:base` ? '✓' : <PlusIcon className="h-4 w-4" />}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <div className="shrink-0 border-t border-white/10 bg-[#0a0a0a] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setOrderOpen(false)
                  window.setTimeout(openCart, 80)
                }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#e31c25] px-5 text-sm font-bold text-white"
              >
                <ShoppingBagIcon className="h-4 w-4" />
                {t('xp.menu.view_cart')}{itemCount > 0 ? ` · ${itemCount} ${t('xp.menu.items')}` : ''}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}

      {mounted && zoomPage !== null && createPortal(
        <div className="fixed inset-0 z-[110] overflow-auto overscroll-contain bg-black/96" role="dialog" aria-modal="true" aria-label={`${t('xp.menu.zoom_title')} ${zoomPage}`}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/12 bg-black/88 px-4 py-3 backdrop-blur-md">
            <p className="text-sm font-bold text-white">{Math.round(zoomScale * 100)}%</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setZoomScale(scale => Math.max(1, scale - 0.5))} disabled={zoomScale <= 1} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-xl text-white disabled:opacity-30" aria-label="Zoom out">−</button>
              <button type="button" onClick={() => setZoomScale(scale => Math.min(4, scale + 0.5))} disabled={zoomScale >= 4} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-xl text-white disabled:opacity-30" aria-label="Zoom in">+</button>
              <button type="button" onClick={() => setZoomPage(null)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white" aria-label={t('xp.menu.close_zoom')}><XIcon className="h-5 w-5" /></button>
            </div>
          </div>
          <div
            className="mx-auto bg-black"
            style={{ width: `calc(min(100vw, 900px) * ${zoomScale})`, touchAction: zoomScale > 1 ? 'pan-x pan-y' : 'pan-y' }}
            onDoubleClick={() => setZoomScale(scale => scale === 1 ? 2 : 1)}
            onTouchStart={event => {
              if (event.touches.length !== 2) return
              pinchStartDistance.current = touchDistance(event.touches)
              pinchStartScale.current = zoomScale
            }}
            onTouchMove={event => {
              if (event.touches.length !== 2 || pinchStartDistance.current === null) return
              const nextScale = pinchStartScale.current * touchDistance(event.touches) / pinchStartDistance.current
              setZoomScale(Math.min(4, Math.max(1, nextScale)))
            }}
            onTouchEnd={() => { pinchStartDistance.current = null }}
          >
            <Image
              src={pageSource(PDF_PAGES.find(page => page.number === zoomPage) ?? PDF_PAGES[0])}
              alt={`Trang menu JAPA ${zoomPage}`}
              width={PDF_PAGES.find(page => page.number === zoomPage)?.width ?? 1787}
              height={PDF_PAGES.find(page => page.number === zoomPage)?.height ?? 2527}
              priority
              className="h-auto w-full max-w-none select-none"
              draggable={false}
            />
          </div>
        </div>,
        document.body,
      )}
    </section>
  )
}
