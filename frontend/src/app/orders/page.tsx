'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { useI18n } from '@/i18n/I18nContext'
import type { TKey } from '@/i18n/dictionary'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { statusLabelKey } from '@/lib/fulfillment'
import { formatCurrency } from '@/lib/currency'
import {
  readLookupToken,
  readLookupEmail,
  clearLookupSession,
} from '@/lib/lookupToken'

// =====================================================================
// Backend types — khớp với shapeOrder() ở BE
// =====================================================================

type BackendStatus =
  | 'pending_payment' | 'paid' | 'preparing'
  | 'delivering' | 'completed' | 'cancelled'

type PaymentMethod = 'cash_on_delivery' | 'paypal' | 'bank_qr_image'

interface BackendOrderItem {
  id:           string
  dishName:     string
  dishImageUrl: string | null
  quantity:     number
  lineTotal:    number
}

interface BackendOrder {
  id:            string
  code:          string
  status:        BackendStatus
  fulfillment?:  'delivery' | 'pickup'
  total:         number
  currency:      string
  paymentMethod: PaymentMethod
  createdAt:     string
  items:         BackendOrderItem[]
}

interface ListResponse { orders: BackendOrder[] }

const PAGE_SIZE = 3

// =====================================================================
// Tab → backend status mapping
// =====================================================================

type TabKey = 'placed' | 'shipping' | 'delivered' | 'cancelled'

const TABS: { key: TabKey; labelKey: TKey; statuses: BackendStatus[] }[] = [
  { key: 'placed',    labelKey: 'orders.tab.placed',    statuses: ['pending_payment', 'paid', 'preparing'] },
  { key: 'shipping',  labelKey: 'orders.tab.shipping',  statuses: ['delivering'] },
  { key: 'delivered', labelKey: 'orders.tab.delivered', statuses: ['completed'] },
  { key: 'cancelled', labelKey: 'orders.tab.cancelled', statuses: ['cancelled'] },
]

const STATUS_KEY: Record<BackendStatus, TKey> = {
  pending_payment: 'status.placed',
  paid:            'status.placed',
  preparing:       'status.preparing',
  delivering:      'status.shipping',
  completed:       'status.delivered',
  cancelled:       'status.cancelled',
}

const PAYMENT_SHORT: Record<PaymentMethod, string> = {
  cash_on_delivery: 'Cash',
  paypal:           'PayPal',
  bank_qr_image:    'VietQR',
}

// =====================================================================
// Page
// =====================================================================

export default function OrdersPage() {
  const { t, formatDate, locale } = useI18n()
  const { user } = useAuth()
  const router = useRouter()

  const [active, setActive] = useState<TabKey>('placed')
  const [orders, setOrders] = useState<BackendOrder[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  // Đổi tab → reset về trang 1 (tránh trường hợp tab mới có ít đơn hơn page cũ)
  useEffect(() => { setPage(1) }, [active])

  // Load orders: customer → /orders, guest có lookup token → /orders/lookup,
  // không có gì → đẩy sang /orders/lookup để guest verify OTP.
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        if (user) {
          const res = await api<ListResponse>('/orders', { locale })
          if (!cancelled) setOrders(res.orders)
          return
        }

        const lookupTok = readLookupToken()
        if (lookupTok) {
          try {
            const res = await api<ListResponse>('/orders/lookup', {
              lookupToken: lookupTok,
              locale,
            })
            if (!cancelled) setOrders(res.orders)
            return
          } catch (e) {
            if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
              clearLookupSession()
              router.replace('/orders/lookup')
              return
            }
            throw e
          }
        }

        // Chưa login + chưa có lookup session → bắt verify OTP
        router.replace('/orders/lookup')
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof ApiError ? e.message : t('checkout.error.generic'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => { cancelled = true }
  }, [user, locale, router, t])

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { placed: 0, shipping: 0, delivered: 0, cancelled: 0 }
    if (!orders) return c
    for (const tab of TABS) {
      c[tab.key] = orders.filter((o) => tab.statuses.includes(o.status)).length
    }
    return c
  }, [orders])

  const filtered: BackendOrder[] = useMemo(() => {
    if (!orders) return []
    const tab = TABS.find((t) => t.key === active)!
    return orders.filter((o) => tab.statuses.includes(o.status))
  }, [active, orders])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const visible    = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  )

  const lookupEmail = !user ? readLookupEmail() : null

  return (
    <>
      <Header />
      <main className="menu-page-bg storefront-page-shell">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          {/* Page header */}
          <div className="mb-10">
            <div
              className="text-[10px] uppercase text-[var(--customer-subtle)] mb-3"
              style={{ letterSpacing: '0.5px' }}
            >
              {t('orders.eyebrow')}
            </div>
            <h1
              className="font-display text-[var(--customer-text)] text-[26px] sm:text-[32px] font-medium"
              style={{ lineHeight: 1.15 }}
            >
              {t('orders.title')}
            </h1>
            <p
              className="text-[var(--customer-muted)] text-[14px] mt-2 max-w-xl"
              style={{ lineHeight: 1.55 }}
            >
              {t('orders.subtitle')}
            </p>

            {/* Guest lookup banner — cho phép sign out để dùng email khác */}
            {!user && lookupEmail && (
              <div className="mt-5 flex flex-col items-start justify-between gap-2 text-[13px] text-[var(--customer-muted)] sm:flex-row sm:items-center sm:gap-3">
                <span className="truncate">
                  {t('lookup.signed_in_as').replace('{{email}}', lookupEmail)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearLookupSession()
                    router.replace('/orders/lookup')
                  }}
                  className="text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] transition-colors shrink-0"
                >
                  {t('lookup.use_different_email')}
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              className="mb-6 rounded-xl px-3.5 py-2.5 text-[13px]"
              style={{ backgroundColor: '#fef3f2', boxShadow: '0 0 0 1px #f4cdca', color: '#b53333' }}
            >
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="mb-8">
            <div
              className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--customer-panel)]"
              style={{ boxShadow: '0 0 0 1px var(--customer-border-strong)' }}
            >
              {TABS.map((tab) => {
                const isActive = tab.key === active
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActive(tab.key)}
                    className={`px-4 py-1.5 text-[14px] rounded-lg whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[var(--customer-accent)] text-[var(--customer-text)] font-medium'
                        : 'text-[var(--customer-muted)] hover:bg-gold/10'
                    }`}
                  >
                    <span>{t(tab.labelKey)}</span>
                    {counts[tab.key] > 0 && (
                      <span
                        className={`ml-2 text-[12px] ${
                          isActive ? 'text-[var(--customer-subtle)]' : 'text-[var(--customer-subtle)]'
                        }`}
                      >
                        {counts[tab.key]}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* List */}
          <div className="space-y-3">
            {loading ? (
              <div
                className="rounded-2xl bg-[var(--customer-panel)] py-20 text-center text-[var(--customer-subtle)] text-[14px]"
                style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
              >
                {t('order_detail.loading')}
              </div>
            ) : visible.length === 0 ? (
              <div
                className="rounded-2xl bg-[var(--customer-panel)] py-20 text-center"
                style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
              >
                <div className="font-display text-[var(--customer-text)] text-[20px] font-medium">
                  {t('orders.empty.title')}
                </div>
                <div className="text-[var(--customer-subtle)] text-[14px] mt-1">
                  {t('orders.empty.body')}
                </div>
              </div>
            ) : (
              visible.map((order) => {
                const totalQty = order.items.reduce((s, i) => s + i.quantity, 0)
                return (
                  <Link
                    key={order.id}
                    href={`/orders/${encodeURIComponent(order.code)}`}
                    className="group block rounded-2xl bg-[var(--customer-panel)] p-5 transition-all"
                    style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
                  >
                    <div className="flex items-baseline justify-between gap-3 mb-1">
                      <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                        <span
                          className="text-[10px] uppercase text-[var(--customer-subtle)] font-medium"
                          style={{ letterSpacing: '0.5px' }}
                        >
                          {t('orders.code')}
                        </span>
                        <span className="font-display text-[var(--customer-text)] text-[17px] font-medium">
                          #{order.code}
                        </span>
                      </div>
                      <span className="text-[12px] text-[var(--customer-subtle)] flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            order.status === 'cancelled'
                              ? 'bg-[#b53333]'
                              : order.status === 'completed'
                              ? 'bg-[var(--customer-muted)]'
                              : 'bg-[var(--customer-accent)]'
                          }`}
                        />
                        {t(order.fulfillment === 'pickup' && (order.status === 'delivering' || order.status === 'completed')
                          ? statusLabelKey(order.status, order.fulfillment)
                          : STATUS_KEY[order.status])}
                      </span>
                    </div>

                    <div className="text-[13px] text-[var(--customer-subtle)] mb-4">
                      {formatDate(order.createdAt)}
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 4).map((item, idx) =>
                          item.dishImageUrl ? (
                            <div
                              key={idx}
                              className="relative w-9 h-9 rounded-full overflow-hidden bg-[var(--customer-border-strong)]"
                              style={{ boxShadow: '0 0 0 2px var(--customer-panel)' }}
                            >
                              <Image
                                src={item.dishImageUrl}
                                alt={item.dishName}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </div>
                          ) : null,
                        )}
                      </div>
                      <div className="text-[14px] text-[var(--customer-muted)] ml-1.5 line-clamp-1 flex-1 min-w-0">
                        {order.items.map((i) => i.dishName).join(' · ')}
                      </div>
                    </div>

                    <div
                      className="flex items-baseline justify-between pt-4"
                      style={{ borderTop: '1px solid var(--customer-border)' }}
                    >
                      <div className="text-[13px] text-[var(--customer-subtle)]">
                        {totalQty} {t('orders.items_count')} · {PAYMENT_SHORT[order.paymentMethod]}
                      </div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-sans text-[var(--customer-text)] text-[18px] font-medium tabular-nums">
                          {formatCurrency(order.total, order.currency, locale)}
                        </span>
                        <span className="text-[14px] text-[var(--customer-accent)] group-hover:text-[var(--customer-accent-hover)] transition-colors">
                          {t('orders.detail')} →
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })
            )}
          </div>

          {filtered.length > PAGE_SIZE && (
            <OrdersPagination
              page={safePage}
              totalPages={totalPages}
              onChange={setPage}
              t={t}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

function OrdersPagination({
  page, totalPages, onChange, t,
}: {
  page:       number
  totalPages: number
  onChange:   (p: number) => void
  t:          (k: TKey) => string
}) {
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className="mt-6 flex items-center justify-between gap-3 text-[13px]">
      <span className="text-[var(--customer-subtle)] tabular-nums">
        {t('lookup.page_info')
          .replace('{{current}}', String(page))
          .replace('{{total}}',   String(totalPages))}
      </span>
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={!canPrev}
          className="px-3 py-1.5 rounded-lg border border-[var(--customer-border-strong)] bg-[var(--customer-panel)] hover:bg-[var(--customer-border)] text-[var(--customer-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          ← {t('lookup.prev')}
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={!canNext}
          className="px-3 py-1.5 rounded-lg border border-[var(--customer-border-strong)] bg-[var(--customer-panel)] hover:bg-[var(--customer-border)] text-[var(--customer-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {t('lookup.next')} →
        </button>
      </div>
    </div>
  )
}
