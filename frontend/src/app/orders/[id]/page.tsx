'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams, useSearchParams } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { useI18n } from '@/i18n/I18nContext'
import { api, ApiError } from '@/lib/api'
import { readOrderToken, saveOrderToken } from '@/lib/guestToken'
import { readLookupToken } from '@/lib/lookupToken'
import { useAuth } from '@/context/AuthContext'
import { statusLabelKey, storeMapsUrl } from '@/lib/fulfillment'
import { formatCurrency } from '@/lib/currency'

// =====================================================================
// API types
// =====================================================================

interface OrderItemResp {
  id:           string
  dishId:       string
  dishName:     string
  dishImageUrl: string | null
  unitPrice:    number
  quantity:     number
  options:      Array<{ option_id: string; value_id: string; label: string; price_delta: number }> | null
  lineTotal:    number
  note:         string | null
}

interface AddressSnapshot {
  recipient:   string
  phone:       string
  line:        string
  city:        string
  country:     string
  postal_code: string | null
  ward?:       string | null
  district?:   string | null
  note?:       string | null
}

interface DeliveryFeeBreakdown {
  distance_km?:        number
  duration_minutes?:   number
  per_km?:             number
  base_fee?:           number
  threshold?:          number | null
  free_ship_applied?:  boolean
  radius_km?:          number
  store_lat?:          number
  store_lng?:          number
  provider?:           string
  alternatives_count?: number
  selection_strategy?: string
}

interface OrderResp {
  id:                  string
  code:                string
  userId:              string | null
  contactName:         string
  contactEmail:        string
  contactPhone:        string
  fulfillment?:        'delivery' | 'pickup'
  addressSnapshot:     AddressSnapshot & { lat?: number | null; lng?: number | null; pickup?: boolean }
  subtotal:            number
  deliveryFee:         number
  distanceKm:          number | null
  durationMinutes:     number | null
  deliveryFeeBreakdown: DeliveryFeeBreakdown | null
  discount:            number
  total:               number
  currency:            string
  status:              'pending_payment' | 'paid' | 'preparing' | 'delivering' | 'completed' | 'cancelled'
  paymentMethod:       'cash_on_delivery' | 'paypal' | 'bank_qr_image'
  customerNote:        string | null
  scheduledAt:         string | null
  estimatedReadyAt:    string | null
  createdAt:           string
  updatedAt:           string
  items:               OrderItemResp[]
}

interface BankInstr {
  method:          'bank_qr_image'
  provider:        'payos' | 'sepay'
  amount:          number
  currency:        'VND'
  originalAmount:  number
  originalCurrency: string
  reference:       string
  qrImageUrl:      string
  bankQrImageUrl:  string | null
  bankAccountName: string | null
  bankAccountNo:   string | null
  bankName:        string | null
  checkoutUrl?:    string
  paymentLinkId?:  string
}
interface PaypalInstr {
  method:       'paypal'
  amount:       number
  currency?:    string
  reference:    string
  paypalEmail:  string | null
  paypalMeLink: string | null
}
interface CashInstr { method: 'cash_on_delivery'; amount: number; reference: string }
type PaymentInstructions = BankInstr | PaypalInstr | CashInstr

interface GetOrderResponse {
  order: OrderResp
  paymentInstructions?: PaymentInstructions
}

const STATUS_DOT: Record<OrderResp['status'], string> = {
  pending_payment: 'var(--customer-accent)',
  paid:            'var(--customer-accent)',
  preparing:       'var(--customer-accent)',
  delivering:      'var(--customer-accent)',
  completed:       'var(--customer-muted)',
  cancelled:       '#b53333',
}

export default function OrderDetailPage() {
  const { user }     = useAuth()
  const params       = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { t, locale, formatDate } = useI18n()

  const code = params.id

  const [data,    setData]    = useState<GetOrderResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const loadOrder = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError(null)
    try {
      const urlToken = searchParams.get('token') ?? undefined
      const lsToken  = !urlToken ? readOrderToken(code) ?? undefined : undefined
      const guest    = urlToken || lsToken
      const lookup   = readLookupToken() ?? undefined

      if (urlToken) saveOrderToken(code, urlToken)

      const res = await api<GetOrderResponse>(`/orders/${encodeURIComponent(code)}`, {
        guestToken: guest,
        lookupToken: lookup,
        locale,
      })
      setData(res)
    } catch (e) {
      if (silent) return
      if (e instanceof ApiError) {
        if (e.status === 404) setError(t('order_detail.not_found'))
        else if (e.status === 403) setError(t('order_detail.no_access'))
        else setError(e.message)
      } else {
        setError(t('checkout.error.generic'))
      }
    } finally {
      if (!silent) setLoading(false)
    }
  }, [code, searchParams, locale, t])

  useEffect(() => { void loadOrder() }, [loadOrder])

  // The active bank provider confirms asynchronously through a signed webhook.
  useEffect(() => {
    if (data?.order.status !== 'pending_payment' || data.order.paymentMethod !== 'bank_qr_image') return
    const timer = window.setInterval(() => { void loadOrder(true) }, 3_000)
    return () => window.clearInterval(timer)
  }, [data?.order.status, data?.order.paymentMethod, loadOrder])

  if (loading) {
    return (
      <>
        <Header />
        <main className="menu-page-bg storefront-page-shell text-center text-[var(--customer-subtle)]">
          {t('order_detail.loading')}
        </main>
        <Footer />
      </>
    )
  }

  if (error || !data) {
    return (
      <>
        <Header />
        <main className="menu-page-bg storefront-page-shell">
          <div className="max-w-xl mx-auto px-5 sm:px-6 text-center">
            <div
              className="rounded-2xl bg-[var(--customer-panel)] py-16 px-6"
              style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
            >
              <h1
                className="font-display text-[var(--customer-text)] text-[22px] font-medium"
                style={{ lineHeight: 1.2 }}
              >
                {error ?? t('order_detail.not_found')}
              </h1>
              <Link
                href="/"
                className="inline-flex items-center gap-2 mt-6 bg-[var(--customer-accent)] hover:bg-[var(--customer-accent-hover)] text-[var(--customer-text)] font-medium text-[14px] px-5 py-2.5 rounded-xl transition-colors"
              >
                {t('checkout.empty.cta')} →
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const { order, paymentInstructions } = data
  const formatPrice = (amount: number) => formatCurrency(amount, order.currency, locale)
  const addr = order.addressSnapshot
  // Pickup: addressSnapshot = địa chỉ quán lúc đặt đơn
  const isPickup = order.fulfillment === 'pickup'

  return (
    <>
      <Header />
      <main className="menu-page-bg storefront-page-shell">
        <div className="max-w-3xl mx-auto px-5 sm:px-6">
          <Link
            href={user ? '/orders' : '/orders/lookup'}
            className="inline-flex items-center gap-1.5 text-[14px] text-[var(--customer-muted)] hover:text-[var(--customer-text)] mb-6 transition-colors"
          >
            ← {t('order.back')}
          </Link>

          {/* Header */}
          <div
            className="rounded-2xl bg-[var(--customer-panel)] mb-4 overflow-hidden px-6 py-5"
            style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-[10px] uppercase text-[var(--customer-subtle)] font-medium" style={{ letterSpacing: '0.5px' }}>
                    {t('order.code_label')}
                  </span>
                  <span className="font-display text-[var(--customer-text)] text-[20px] sm:text-[22px] font-medium">
                    {order.code}
                  </span>
                </div>
                <div className="text-[13px] text-[var(--customer-subtle)] mt-1">
                  {t('order.placed_at')} · {formatDate(order.createdAt)}
                </div>
              </div>
              <span className="text-[13px] text-[var(--customer-muted)] flex items-center gap-1.5 flex-shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: STATUS_DOT[order.status] }}
                />
                {t(statusLabelKey(order.status, order.fulfillment))}
              </span>
            </div>
          </div>

          {/* Payment instructions */}
          {paymentInstructions && order.status === 'pending_payment' && (
            <PaymentBlock instr={paymentInstructions} isPickup={isPickup} orderCurrency={order.currency} />
          )}
          {!paymentInstructions && order.status === 'pending_payment' && order.paymentMethod === 'bank_qr_image' && (
            <div className="mb-4 rounded-2xl bg-[var(--customer-panel)] p-5 text-center text-[13px] text-[var(--customer-muted)]" style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}>
              Chưa thể tải mã thanh toán. Vui lòng tải lại trang hoặc liên hệ nhà hàng.
            </div>
          )}

          {/* Items */}
          <div
            className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6 mb-4"
            style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
          >
            <h2 className="font-display text-[var(--customer-text)] text-[20px] font-medium mb-5" style={{ lineHeight: 1.2 }}>
              {t('order.items_title')}
            </h2>
            <div>
              {order.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                  style={idx > 0 ? { borderTop: '1px solid var(--customer-border)' } : undefined}
                >
                  {item.dishImageUrl && (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[var(--customer-border-strong)] flex-shrink-0">
                      <Image src={item.dishImageUrl} alt={item.dishName} fill sizes="56px" className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-[var(--customer-text)] text-[16px] font-medium leading-tight">
                      {item.dishName}
                    </div>
                    {item.options && item.options.length > 0 && (
                      <div className="text-[12px] text-[var(--customer-subtle)] mt-0.5">
                        {item.options.map(o => o.label).join(' · ')}
                      </div>
                    )}
                    <div className="text-[13px] text-[var(--customer-subtle)] mt-1">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </div>
                    {item.note && (
                      <div className="text-[12px] text-[var(--customer-subtle)] mt-1 italic">{item.note}</div>
                    )}
                  </div>
                  <div className="font-sans text-[var(--customer-text)] text-[16px] font-medium whitespace-nowrap tabular-nums">
                    {formatPrice(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-5 space-y-2 text-[14px]" style={{ borderTop: '1px solid var(--customer-border)' }}>
              <div className="flex justify-between text-[var(--customer-muted)]">
                <span>{t('order.subtotal')}</span>
                <span className="text-[var(--customer-text)]">{formatPrice(order.subtotal)}</span>
              </div>
              {isPickup ? (
                <div className="flex justify-between text-[var(--customer-muted)]">
                  <span>{t('checkout.summary.pickup')}</span>
                  <span className="text-[var(--customer-accent)] font-medium">{t('checkout.summary.shipping_free')}</span>
                </div>
              ) : (
                <div className="flex justify-between text-[var(--customer-muted)]">
                  <span>{t('order.shipping_fee')}</span>
                  <span className="text-[var(--customer-text)]">{formatPrice(order.deliveryFee)}</span>
                </div>
              )}
              {order.distanceKm != null && (
                <div className="flex justify-between text-[var(--customer-subtle)] text-[12px]">
                  <span>{t('checkout.summary.distance')}</span>
                  <span>
                    {order.distanceKm.toFixed(1).replace('.', locale === 'de' ? ',' : '.')} km
                  </span>
                </div>
              )}
              <div
                className="flex items-baseline justify-between pt-3 mt-3"
                style={{ borderTop: '1px solid var(--customer-border)' }}
              >
                <span className="font-display text-[var(--customer-text)] text-[16px] font-medium">
                  {t('order.total')}
                </span>
                <span className="font-sans text-[var(--customer-text)] text-[22px] font-medium tabular-nums">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery route (transparency E) */}
          {order.distanceKm != null && (
            <RouteBlock
              distanceKm={order.distanceKm}
              durationMinutes={order.durationMinutes}
              storeLat={order.deliveryFeeBreakdown?.store_lat ?? null}
              storeLng={order.deliveryFeeBreakdown?.store_lng ?? null}
              destLat={order.addressSnapshot.lat ?? null}
              destLng={order.addressSnapshot.lng ?? null}
            />
          )}

          {/* Customer + payment summary */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6" style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}>
              <h2 className="font-display text-[var(--customer-text)] text-[16px] font-medium mb-4" style={{ lineHeight: 1.2 }}>
                {t(isPickup ? 'order.pickup_info' : 'order.shipping_info')}
              </h2>
              <dl className="space-y-3.5 text-[14px]">
                <Item label={t('order.recipient')} value={order.contactName} />
                <Item label={t('order.phone')}     value={order.contactPhone} />
                <Item
                  label={t(isPickup ? 'order.pickup_location' : 'order.address')}
                  value={[addr.line, [addr.postal_code, addr.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')}
                />
                {isPickup && (() => {
                  const url = storeMapsUrl({ lat: addr.lat ?? null, lng: addr.lng ?? null, address: addr.line })
                  return url ? (
                    <div>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[13px] text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] transition-colors"
                      >
                        {t('checkout.pickup.directions')} ↗
                      </a>
                    </div>
                  ) : null
                })()}
                {order.customerNote && <Item label={t('order.note')} value={order.customerNote} italic />}
              </dl>
            </div>

            <div className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6" style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}>
              <h2 className="font-display text-[var(--customer-text)] text-[16px] font-medium mb-4" style={{ lineHeight: 1.2 }}>
                {t('order.payment')}
              </h2>
              <div className="text-[14px]">
                <div className="text-[10px] uppercase text-[var(--customer-subtle)] font-medium" style={{ letterSpacing: '0.5px' }}>
                  {t('order.payment_method')}
                </div>
                <div className="text-[var(--customer-text)] mt-0.5">
                  {order.paymentMethod === 'bank_qr_image' && t('checkout.payment.bank')}
                  {order.paymentMethod === 'paypal'        && t('checkout.payment.paypal')}
                  {order.paymentMethod === 'cash_on_delivery' && t(isPickup ? 'checkout.payment.cash_pickup' : 'checkout.payment.cash')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

// =====================================================================
// Subcomponents
// =====================================================================

function RouteBlock({
  distanceKm, durationMinutes, storeLat, storeLng, destLat, destLng,
}: {
  distanceKm:      number
  durationMinutes: number | null
  storeLat:        number | null
  storeLng:        number | null
  destLat:         number | null
  destLng:         number | null
}) {
  const { t, locale } = useI18n()
  const km = distanceKm.toFixed(1).replace('.', locale === 'de' ? ',' : '.')
  const minutes = durationMinutes != null ? Math.round(durationMinutes) : null

  // Google Maps directions URL — chỉ build khi có đủ 4 coords để khách self-verify
  const gmapUrl =
    storeLat != null && storeLng != null && destLat != null && destLng != null
      ? `https://www.google.com/maps/dir/?api=1&origin=${storeLat},${storeLng}&destination=${destLat},${destLng}&travelmode=driving`
      : null

  return (
    <div
      className="rounded-2xl bg-[var(--customer-panel)] p-5 sm:p-6 mb-4"
      style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
    >
      <h2 className="font-display text-[var(--customer-text)] text-[16px] font-medium mb-2" style={{ lineHeight: 1.2 }}>
        {t('order_detail.route.title')}
      </h2>
      <div className="text-[13px] text-[var(--customer-muted)]" style={{ lineHeight: 1.5 }}>
        {t('order_detail.route.via')
          .replace('{{km}}',      km)
          .replace('{{minutes}}', minutes != null ? String(minutes) : '—')}
      </div>
      {gmapUrl && (
        <a
          href={gmapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mt-3 text-[13px] text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] transition-colors"
        >
          {t('order_detail.route.verify')} ↗
        </a>
      )}
    </div>
  )
}

function PaymentBlock({ instr, isPickup, orderCurrency }: { instr: PaymentInstructions; isPickup: boolean; orderCurrency: string }) {
  const { t, locale } = useI18n()

  if (instr.method === 'bank_qr_image') {
    const amountVnd = formatCurrency(instr.amount, instr.currency, locale)
    const providerName = instr.provider === 'payos' ? 'payOS' : 'SePay'
    return (
      <div
        className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6 mb-4"
        style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
      >
        <div className="text-[10px] uppercase tracking-wide text-[var(--customer-accent)] mb-2 font-medium">
          {t('order_detail.payment.title')}
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="mx-auto w-full max-w-[280px] shrink-0 overflow-hidden rounded-xl bg-white p-2 sm:mx-0">
            <Image
              src={instr.qrImageUrl}
              alt={`${providerName} VietQR`}
              width={560}
              height={700}
              unoptimized
              className="h-auto w-full"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[var(--customer-text)] text-[20px] font-medium mb-2" style={{ lineHeight: 1.2 }}>
              {providerName} · {t('order_detail.payment.bank.title')}
            </h2>
            <p className="text-[13px] text-[var(--customer-muted)] mb-4" style={{ lineHeight: 1.5 }}>
              {t('order_detail.payment.bank.scan')}
            </p>

            <div className="mb-4 flex items-center gap-2 rounded-xl bg-[var(--customer-field)] px-3 py-2 text-[12px] text-[var(--customer-muted)]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--customer-accent)]" />
              {t('order_detail.payment.bank.waiting').replace(/SePay|payOS/g, providerName)}
            </div>

            {instr.checkoutUrl && (
              <a
                href={instr.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--customer-accent)] px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Mở trang thanh toán payOS
              </a>
            )}

            <dl className="space-y-2.5 text-[13px]">
              {instr.bankAccountName && <Item label={t('order_detail.payment.recipient')} value={instr.bankAccountName} copyValue={instr.bankAccountName} />}
              {instr.bankAccountNo && <Item label={t('order_detail.payment.iban')} value={instr.bankAccountNo} mono copyValue={instr.bankAccountNo.replace(/\s+/g, '')} />}
              {instr.bankName && <Item label={t('order_detail.payment.bank_name')} value={instr.bankName} />}
              <Item label={t('order_detail.payment.reference')} value={instr.reference} mono accent copyValue={instr.reference} />
              <Item label={t('order_detail.payment.amount')} value={amountVnd} accent copyValue={String(instr.amount)} />
            </dl>
          </div>
        </div>
      </div>
    )
  }

  if (instr.method === 'paypal') {
    return (
      <div
        className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6 mb-4"
        style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
      >
        <div className="text-[10px] uppercase tracking-wide text-[var(--customer-accent)] mb-2 font-medium">
          {t('order_detail.payment.title')}
        </div>
        <h2 className="font-display text-[var(--customer-text)] text-[20px] font-medium mb-3" style={{ lineHeight: 1.2 }}>
          {t('order_detail.payment.paypal.title')}
        </h2>
        <dl className="space-y-2.5 text-[13px]">
          {instr.paypalEmail && (
            <Item label={t('order_detail.payment.paypal.send_to')} value={instr.paypalEmail} mono accent />
          )}
          <Item label={t('order_detail.payment.reference')} value={instr.reference} mono />
          <Item label={t('order_detail.payment.amount')} value={formatCurrency(instr.amount, instr.currency ?? orderCurrency, locale)} accent />
        </dl>
        {instr.paypalMeLink && (
          <a
            href={instr.paypalMeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 bg-[var(--customer-accent)] hover:bg-[var(--customer-accent-hover)] text-[var(--customer-text)] font-medium text-[14px] px-4 py-2 rounded-xl transition-colors"
          >
            {t('order_detail.payment.paypal.link')} ↗
          </a>
        )}
      </div>
    )
  }

  // cash_on_delivery
  return (
    <div
      className="rounded-2xl bg-[var(--customer-panel)] p-4 sm:p-6 mb-4"
      style={{ boxShadow: '0 0 0 1px var(--customer-border)' }}
    >
      <div className="text-[10px] uppercase tracking-wide text-[var(--customer-accent)] mb-2 font-medium">
        {t('order_detail.payment.title')}
      </div>
      <h2 className="font-display text-[var(--customer-text)] text-[20px] font-medium mb-2" style={{ lineHeight: 1.2 }}>
        {t(isPickup ? 'order_detail.payment.cash_pickup.title' : 'order_detail.payment.cash.title')}
      </h2>
      <p className="text-[13px] text-[var(--customer-muted)]">{t(isPickup ? 'order_detail.payment.cash_pickup.body' : 'order_detail.payment.cash.body')}</p>
    </div>
  )
}

function Item({
  label, value, italic, mono, accent, copyValue,
}: { label: string; value: string; italic?: boolean; mono?: boolean; accent?: boolean; copyValue?: string }) {
  const [copied, setCopied] = useState(false)
  async function doCopy() {
    if (!copyValue) return
    try {
      await navigator.clipboard.writeText(copyValue)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch { /* ignore */ }
  }
  return (
    <div>
      <dt className="text-[10px] uppercase text-[var(--customer-subtle)] font-medium" style={{ letterSpacing: '0.5px' }}>
        {label}
      </dt>
      <dd
        className={`mt-0.5 flex items-center gap-1.5 ${italic ? 'text-[var(--customer-muted)] italic' : accent ? 'text-[var(--customer-accent)] font-medium' : 'text-[var(--customer-text)]'} ${mono ? 'font-mono' : ''}`}
        style={{ lineHeight: 1.5 }}
      >
        <span className="min-w-0 break-all">{value}</span>
        {copyValue && (
          <button
            type="button"
            onClick={doCopy}
            aria-label="Kopieren"
            className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors ${
              copied ? 'text-[#4a7c2a]' : 'text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] hover:bg-[var(--customer-field)]'
            }`}
          >
            {copied ? (
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>
        )}
      </dd>
    </div>
  )
}
