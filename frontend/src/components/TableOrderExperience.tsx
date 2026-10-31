'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import { useMenuCategories } from '@/lib/menuApi'
import { formatCurrency } from '@/lib/currency'
import { useStoreSettings } from '@/lib/storeApi'
import { openTableSession, requestTablePayment, submitTableItems, type TableOrderSession } from '@/lib/tableOrders'
import type { MenuItem } from '@/types'

interface TableCartLine {
  key: string
  item: MenuItem
  quantity: number
  variantIndex: number
}

const SESSION_KEY_PREFIX = 'japa-table-session:'

export default function TableOrderExperience({ token }: { token: string }) {
  const { locale, tCategory } = useI18n()
  const { store } = useStoreSettings()
  const categories = useMenuCategories()
  const [session, setSession] = useState<TableOrderSession | null>(null)
  const [cart, setCart] = useState<TableCartLine[]>([])
  const [selectedVariants, setSelectedVariants] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [orderedOpen, setOrderedOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestNote, setGuestNote] = useState('')

  const currency = store?.currency ?? 'VND'
  const locked = session?.status === 'payment_requested' || session?.status === 'completed' || session?.status === 'cancelled'

  useEffect(() => {
    let cancelled = false
    const storedSessionId = window.localStorage.getItem(`${SESSION_KEY_PREFIX}${token}`)
    openTableSession(token, storedSessionId)
      .catch(() => {
        if (storedSessionId) {
          window.localStorage.removeItem(`${SESSION_KEY_PREFIX}${token}`)
          return openTableSession(token)
        }
        throw new Error('Không thể mở bàn.')
      })
      .then(result => {
        if (cancelled) return
        setSession(result.session)
        setGuestName(result.session.guestName ?? '')
        setGuestNote(result.session.guestNote ?? '')
        window.localStorage.setItem(`${SESSION_KEY_PREFIX}${token}`, result.session.id)
      })
      .catch(err => !cancelled && setError(err instanceof Error ? err.message : 'Mã QR không hợp lệ.'))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [token])

  useEffect(() => {
    if (!session || session.status === 'completed' || session.status === 'cancelled') return
    const timer = window.setInterval(() => {
      openTableSession(token, session.id).then(result => setSession(result.session)).catch(() => undefined)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [session?.id, session?.status, token])

  const cartTotal = useMemo(() => cart.reduce((sum, line) => {
    const variant = line.item.variants?.[line.variantIndex]
    return sum + (variant?.price ?? line.item.price ?? 0) * line.quantity
  }, 0), [cart])
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  function addItem(item: MenuItem) {
    if (!item.dishId || locked) return
    const variantIndex = selectedVariants[item.id] ?? 0
    const variantId = item.variants?.[variantIndex]?.valueId ?? 'base'
    const key = `${item.dishId}:${variantId}`
    setCart(current => {
      const existing = current.find(line => line.key === key)
      if (existing) return current.map(line => line.key === key ? { ...line, quantity: line.quantity + 1 } : line)
      return [...current, { key, item, quantity: 1, variantIndex }]
    })
  }

  function changeQuantity(key: string, delta: number) {
    setCart(current => current
      .map(line => line.key === key ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line)
      .filter(line => line.quantity > 0))
  }

  async function submitOrder() {
    if (!session || cart.length === 0) return
    setBusy(true)
    setError('')
    try {
      const result = await submitTableItems(token, {
        session_id: session.id,
        guest_name: guestName || undefined,
        guest_note: guestNote || undefined,
        items: cart.map(line => {
          const variant = line.item.variants?.[line.variantIndex]
          return {
            dish_id: line.item.dishId!,
            quantity: line.quantity,
            options: variant?.valueId && line.item.optionId
              ? [{ option_id: line.item.optionId, value_id: variant.valueId }]
              : [],
          }
        }),
      })
      setSession(result.session)
      setCart([])
      setCartOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi món.')
    } finally {
      setBusy(false)
    }
  }

  async function askForPayment() {
    if (!session) return
    setBusy(true)
    setError('')
    try {
      const result = await requestTablePayment(token, session.id)
      setSession(result.session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể yêu cầu thanh toán.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-[#090504] text-[#edc98e] grid place-items-center">Đang mở bàn...</div>
  if (!session) return <div className="min-h-screen bg-[#090504] px-6 text-center text-[#f1d3ad] grid place-items-center"><p>{error || 'Không thể mở bàn.'}</p></div>

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#090504] pb-28 text-[#f8e7cc]">
      <header className="sticky top-0 z-40 border-b border-[#c88a38]/35 bg-[#120906]/95 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link href="/" className="font-display text-2xl font-bold tracking-[0.16em] text-[#d99a3d]">JAPA</Link>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.24em] text-[#c99550]">Gọi món tại bàn</div>
            <div className="font-display text-lg font-bold text-[#f4d6a5]">{session.table.name}</div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[#b7752c]/30 px-5 py-12 sm:py-16">
        <Image src="/menu/category-backgrounds/page-03.webp" alt="" fill priority className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#100806_0%,rgba(16,8,6,.84)_48%,rgba(10,5,4,.5)_100%)]" />
        <div className="relative mx-auto max-w-5xl">
          <div className="text-xs font-bold uppercase tracking-[0.4em] text-[#d99a3d]">Menu tại bàn · {session.code}</div>
          <h1 className="mt-3 max-w-[11ch] break-words font-display text-[38px] font-bold leading-[1.08] text-[#f6deb6] sm:max-w-2xl sm:text-6xl">Chọn món theo cách của bạn</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#f6e9d7]/68 sm:text-base">Thực đơn JAPA được trình bày theo từng trang như menu tại nhà hàng. Chọn món và gửi trực tiếp đến nhân viên.</p>
          <button type="button" onClick={() => setOrderedOpen(true)} className="mt-6 inline-flex border border-[#d99a3d]/45 bg-black/30 px-4 py-2 text-sm text-[#efc47e] transition hover:border-[#d99a3d]">{session.items.reduce((sum, item) => sum + item.quantity, 0)} món đã đặt · {formatCurrency(session.total, currency, locale)}</button>
        </div>
      </section>

      {session.status === 'payment_requested' && (
        <div className="border-b border-[#d99a3d]/30 bg-[#2a170b] px-4 py-4 text-center text-sm font-semibold text-[#f5cf91]">Đã yêu cầu thanh toán. Nhân viên sẽ xác nhận và hoàn thành bàn.</div>
      )}
      {session.status === 'completed' && (
        <div className="border-b border-emerald-700/30 bg-emerald-950 px-4 py-5 text-center">
          <p className="font-semibold text-emerald-200">Cảm ơn quý khách. Phiên gọi món đã hoàn thành.</p>
          <button type="button" onClick={() => setOrderedOpen(true)} className="mt-3 border-b border-emerald-400 text-sm font-semibold text-emerald-300">Xem danh sách món đã đặt</button>
        </div>
      )}

      {!locked && <div className="mx-auto max-w-[1500px]">
        {categories.map((category, categoryIndex) => {
          const pageNumber = String((categoryIndex % 23) + 3).padStart(2, '0')
          return (
            <section key={category.id} className="relative isolate overflow-hidden border-b border-[#b7752c]/30 px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
              <Image src={`/menu/category-backgrounds/page-${pageNumber}.webp`} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-24" />
              <div className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,rgba(11,6,4,.95),rgba(17,8,5,.8)_52%,rgba(10,5,3,.9))]" />
              <div className="mx-auto max-w-6xl">
                <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#d99a3d]/25 pb-5">
                  <div>
                    <span className="text-xs font-bold tracking-[0.28em] text-[#c98b3c]">{String(categoryIndex + 1).padStart(2, '0')}.</span>
                    <h2 className="mt-2 font-display text-3xl font-bold uppercase text-[#f2cf9f] sm:text-5xl">{tCategory(category.id, category.name)}</h2>
                  </div>
                  <span className="text-sm text-[#e3c49c]/55">{category.items.length} món</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {category.items.map(item => {
                    const variantIndex = selectedVariants[item.id] ?? 0
                    const selectedVariant = item.variants?.[variantIndex]
                    const price = selectedVariant?.price ?? item.price
                    return (
                      <article key={item.id} className="grid min-h-40 min-w-0 grid-cols-[96px_minmax(0,1fr)] overflow-hidden border border-[#d99a3d]/28 bg-[#100806]/82 min-[420px]:grid-cols-[112px_minmax(0,1fr)] sm:grid-cols-[138px_minmax(0,1fr)]" style={{ borderRadius: '4px' }}>
                        <div className="relative min-h-40 bg-[radial-gradient(circle,#45200f,#160b07_72%)]">
                          {item.image && <Image src={item.image} alt={item.name} fill sizes="150px" className={item.image.startsWith('/dishes/japa-upload/photos/') ? 'object-cover object-[center_56%]' : item.image.startsWith('/dishes/japa-pdf/latest/') || item.image.startsWith('/dishes/japa-pdf/new/') || item.image.startsWith('/dishes/japa-pdf/normalized/') ? 'object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,.65)]' : 'object-contain scale-[1.12] drop-shadow-[0_12px_14px_rgba(0,0,0,.65)]'} />}
                        </div>
                        <div className="flex min-w-0 flex-col p-4">
                          <span className="text-[10px] font-bold tracking-[0.2em] text-[#b77b32]">#{item.number}</span>
                          <h3 className="mt-1 font-display text-xl font-bold leading-tight text-[#f5dfc3]">{item.name}</h3>
                          {item.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#ead9c6]/55">{item.description}</p>}
                          {item.variants && item.variants.length > 0 && (
                            <select
                              value={variantIndex}
                              onChange={event => setSelectedVariants(current => ({ ...current, [item.id]: Number(event.target.value) }))}
                              className="mt-3 min-h-9 border border-[#d99a3d]/30 bg-[#1b0d08] px-2 text-xs text-[#f0d5b1] outline-none"
                            >
                              {item.variants.map((variant, index) => <option key={variant.label} value={index}>{variant.label}</option>)}
                            </select>
                          )}
                          <div className="mt-auto flex min-w-0 flex-col items-start gap-2 pt-3 min-[460px]:flex-row min-[460px]:items-end min-[460px]:justify-between">
                            <span className="font-bold text-[#e1a34d]">{price ? formatCurrency(price, currency, locale) : '...'}</span>
                            <button
                              type="button"
                              disabled={!item.dishId || locked}
                              onClick={() => addItem(item)}
                              className="min-h-9 w-full border border-[#d99a3d]/60 px-3 text-xs font-bold text-[#f4d6a5] transition hover:bg-[#d99a3d] hover:text-[#170a05] disabled:opacity-35 min-[460px]:w-auto min-[460px]:shrink-0"
                            >
                              + Thêm món
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            </section>
          )
        })}
      </div>}

      {session.items.length > 0 && session.status === 'submitted' && (
        <section className="mx-auto max-w-4xl px-4 py-12 text-center">
          <h2 className="font-display text-3xl font-bold text-[#f2cf9f]">Đã dùng món xong?</h2>
          <p className="mt-2 text-sm text-[#ead9c6]/60">Bấm yêu cầu thanh toán, nhân viên sẽ kiểm tra và đóng bàn.</p>
          <button onClick={askForPayment} disabled={busy} className="mt-6 min-h-12 bg-[#d99a3d] px-8 font-bold text-[#180b06] disabled:opacity-50">Yêu cầu thanh toán</button>
        </section>
      )}

      {error && <div className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 border border-red-500/40 bg-red-950/95 px-4 py-3 text-sm text-red-100 shadow-2xl">{error}</div>}

      {(!locked || session.items.length > 0) && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#d99a3d]/35 bg-[#120906]/96 px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-4xl min-w-0 items-center justify-between gap-3">
            {session.items.length > 0 && <button type="button" onClick={() => setOrderedOpen(true)} className="min-h-11 min-w-0 flex-1 border border-[#d99a3d]/45 px-3 text-left"><div className="text-[10px] uppercase tracking-[0.15em] text-[#c68b43]">Món đã đặt</div><div className="truncate text-sm font-bold text-[#efc47e]">{session.items.reduce((sum, item) => sum + item.quantity, 0)} món · {formatCurrency(session.total, currency, locale)}</div></button>}
            {!locked && <button type="button" onClick={() => setCartOpen(true)} disabled={cart.length === 0} className="min-h-11 shrink-0 bg-[#d99a3d] px-4 text-sm font-bold text-[#180b06] disabled:opacity-35 sm:px-6 sm:text-base">Giỏ chọn ({cartCount})</button>}
          </div>
        </div>
      )}

      {orderedOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 p-3 backdrop-blur-sm sm:p-6" onClick={() => setOrderedOpen(false)}>
          <div className="ml-auto flex h-full w-full max-w-lg flex-col overflow-hidden bg-[#140a07] shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#d99a3d]/25 p-5">
              <div><div className="text-xs uppercase tracking-[0.25em] text-[#c88a3c]">{session.table.name} · {session.code}</div><h2 className="font-display text-2xl font-bold text-[#f1d1a5]">Món đã đặt</h2></div>
              <button onClick={() => setOrderedOpen(false)} className="h-10 w-10 border border-[#d99a3d]/30 text-xl text-[#e8c89e]">×</button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {session.items.length === 0 ? <div className="grid h-full place-items-center text-sm text-[#dec4a0]/55">Bạn chưa gửi món nào.</div> : session.items.map(item => (
                <div key={item.id} className="flex gap-3 border-b border-[#d99a3d]/15 pb-3">
                  <div className="relative h-16 w-16 shrink-0 bg-[#291309]">{item.image && <Image src={item.image} alt="" fill className="object-contain p-1" />}</div>
                  <div className="min-w-0 flex-1"><div className="font-semibold text-[#f3dcc0]">{item.name}</div><div className="mt-1 text-xs text-[#dfc5a2]/55">Đã gửi lúc {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div><div className="mt-1 text-sm font-bold text-[#d99a3d]">{item.quantity} × {formatCurrency(item.unitPrice, session.currency, locale)}</div></div>
                  <div className="font-semibold text-[#f0d4ae]">{formatCurrency(item.lineTotal, session.currency, locale)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#d99a3d]/25 p-5"><div className="flex justify-between text-lg font-bold"><span>Tổng đã đặt</span><span className="text-[#e1a34d]">{formatCurrency(session.total, session.currency, locale)}</span></div>{session.status === 'payment_requested' && <p className="mt-3 text-center text-sm text-[#e6bd7d]">Đang chờ nhân viên xác nhận thanh toán.</p>}{session.status === 'completed' && <p className="mt-3 text-center text-sm text-emerald-300">Phiên gọi món đã hoàn thành.</p>}</div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 p-3 backdrop-blur-sm sm:p-6" onClick={() => setCartOpen(false)}>
          <div className="ml-auto flex h-full w-full max-w-lg flex-col overflow-hidden bg-[#140a07] shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#d99a3d]/25 p-5">
              <div><div className="text-xs uppercase tracking-[0.25em] text-[#c88a3c]">{session.table.name}</div><h2 className="font-display text-2xl font-bold text-[#f1d1a5]">Món đang chọn</h2></div>
              <button onClick={() => setCartOpen(false)} className="h-10 w-10 border border-[#d99a3d]/30 text-xl text-[#e8c89e]">×</button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cart.map(line => {
                const variant = line.item.variants?.[line.variantIndex]
                const price = variant?.price ?? line.item.price ?? 0
                return (
                  <div key={line.key} className="flex gap-3 border-b border-[#d99a3d]/15 pb-3">
                    <div className="relative h-16 w-16 shrink-0 bg-[#291309]">{line.item.image && <Image src={line.item.image} alt="" fill className="object-contain p-1" />}</div>
                    <div className="min-w-0 flex-1"><div className="font-semibold text-[#f3dcc0]">{line.item.name}</div><div className="text-xs text-[#dfc5a2]/55">{variant?.label}</div><div className="mt-1 text-sm font-bold text-[#d99a3d]">{formatCurrency(price, currency, locale)}</div></div>
                    <div className="flex items-center gap-2"><button onClick={() => changeQuantity(line.key, -1)} className="h-8 w-8 border border-[#d99a3d]/30">−</button><span>{line.quantity}</span><button onClick={() => changeQuantity(line.key, 1)} className="h-8 w-8 border border-[#d99a3d]/30">+</button></div>
                  </div>
                )
              })}
              <input value={guestName} onChange={event => setGuestName(event.target.value)} placeholder="Tên khách (không bắt buộc)" className="mt-4 w-full border border-[#d99a3d]/25 bg-[#0c0604] px-4 py-3 text-sm outline-none placeholder:text-[#d8b98f]/35" />
              <textarea value={guestNote} onChange={event => setGuestNote(event.target.value)} placeholder="Ghi chú chung cho bàn" rows={3} className="w-full resize-none border border-[#d99a3d]/25 bg-[#0c0604] px-4 py-3 text-sm outline-none placeholder:text-[#d8b98f]/35" />
            </div>
            <div className="border-t border-[#d99a3d]/25 p-5"><div className="mb-4 flex justify-between text-lg font-bold"><span>Tổng</span><span className="text-[#e1a34d]">{formatCurrency(cartTotal, currency, locale)}</span></div><button onClick={submitOrder} disabled={busy || cart.length === 0} className="min-h-12 w-full bg-[#d99a3d] font-bold text-[#180b06] disabled:opacity-40">{busy ? 'Đang gửi...' : 'Đặt món cho bàn'}</button></div>
          </div>
        </div>
      )}
    </main>
  )
}
