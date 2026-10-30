'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useI18n } from '@/i18n/I18nContext'
import { DATE_LOCALE } from '@/i18n/dictionary'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminCard from '@/components/admin/AdminCard'
import AdminMetricCard from '@/components/admin/AdminMetricCard'
import StatusBadge, { type OrderStatus } from '@/components/admin/StatusBadge'
import { IconOrders, IconUsers, IconTag, IconChart, IconPlus, IconSettings } from '@/components/admin/AdminIcons'
import { api } from '@/lib/api'
import { formatCurrency } from '@/lib/currency'

interface DashboardData {
  currency: string
  metrics: {
    ordersToday: number
    ordersYesterday: number
    revenueToday: number
    revenueYesterday: number
    pendingPayment: number
    newCustomers7d: number
    newCustomersPrevious7d: number
  }
  revenue7d: Array<{ date: string; revenue: number }>
  recentOrders: Array<{
    code: string
    customer: string
    amount: number
    currency: string
    status: OrderStatus
    createdAt: string
  }>
  topDishes: Array<{
    dishId: string
    name: string
    imageUrl: string | null
    orders: number
    revenue: number
  }>
}

function metricDelta(current: number, previous: number) {
  if (current === 0 && previous === 0) return undefined
  if (previous === 0) return { value: '100%', positive: true }
  const percent = Math.round(Math.abs(((current - previous) / previous) * 100))
  return { value: `${percent}%`, positive: current >= previous }
}

function relativeTime(value: string, locale: string): string {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  if (Math.abs(seconds) < 60) return formatter.format(seconds, 'second')
  const minutes = Math.round(seconds / 60)
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour')
  return formatter.format(Math.round(hours / 24), 'day')
}

export default function AdminDashboardPage() {
  const { t, locale } = useI18n()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setData(await api<DashboardData>('/admin/dashboard'))
      setError(null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed')
    }
  }, [])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => void load(), 30_000)
    return () => window.clearInterval(timer)
  }, [load])

  const currency = data?.currency ?? 'VND'
  const revenue = data?.revenue7d ?? Array.from({ length: 7 }, () => ({ date: '', revenue: 0 }))
  const maxRevenue = Math.max(1, ...revenue.map(item => item.revenue))
  const points = revenue.map((item, index) => {
    const x = (index / Math.max(revenue.length - 1, 1)) * 100
    const y = 92 - (item.revenue / maxRevenue) * 78
    return `${x},${y}`
  }).join(' ')

  const dayLabels = useMemo(() => revenue.map(item => {
    if (!item.date) return '–'
    return new Intl.DateTimeFormat(DATE_LOCALE[locale], { weekday: 'short' }).format(new Date(`${item.date}T12:00:00+07:00`))
  }), [locale, revenue])

  return (
    <>
      <AdminPageHeader eyebrow="Admin" title={t('admin.dashboard.title')} subtitle={t('admin.dashboard.subtitle')} />

      {error && <div className="mb-5 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        <AdminMetricCard
          label={t('admin.dashboard.metric.orders_today')}
          value={data ? data.metrics.ordersToday.toLocaleString(DATE_LOCALE[locale]) : '—'}
          delta={data ? metricDelta(data.metrics.ordersToday, data.metrics.ordersYesterday) : undefined}
          hint={t('admin.dashboard.metric.vs_yesterday')}
          icon={IconOrders}
          accent="brand"
        />
        <AdminMetricCard
          label={t('admin.dashboard.metric.revenue_today')}
          value={data ? formatCurrency(data.metrics.revenueToday, currency, locale) : '—'}
          delta={data ? metricDelta(data.metrics.revenueToday, data.metrics.revenueYesterday) : undefined}
          hint={t('admin.dashboard.metric.vs_yesterday')}
          icon={IconChart}
          accent="success"
        />
        <AdminMetricCard
          label={t('admin.dashboard.metric.pending_payment')}
          value={data ? data.metrics.pendingPayment.toLocaleString(DATE_LOCALE[locale]) : '—'}
          icon={IconTag}
          accent="warning"
        />
        <AdminMetricCard
          label={t('admin.dashboard.metric.new_customers')}
          value={data ? data.metrics.newCustomers7d.toLocaleString(DATE_LOCALE[locale]) : '—'}
          delta={data ? metricDelta(data.metrics.newCustomers7d, data.metrics.newCustomersPrevious7d) : undefined}
          hint={t('admin.dashboard.metric.this_week')}
          icon={IconUsers}
          accent="gray"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminCard title={t('admin.dashboard.revenue_chart')}>
            <div className="relative h-48">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <defs>
                  <linearGradient id="rev-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#465fff" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#465fff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line x1="0" x2="100" y1="92" y2="92" stroke="#e5e7eb" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                <polygon fill="url(#rev-grad)" points={`0,92 ${points} 100,92`} />
                <polyline fill="none" stroke="#465fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" points={points} />
              </svg>
            </div>
            <div className="mt-3 grid grid-cols-7 text-[11px] font-medium text-gray-400">
              {dayLabels.map((day, index) => <div key={`${day}-${index}`} className="text-center">{day}</div>)}
            </div>
          </AdminCard>
        </div>

        <AdminCard title={t('admin.dashboard.quick_actions')}>
          <div className="space-y-2">
            <QuickAction href="/admin/menu/dishes" icon={IconPlus} label={t('admin.dashboard.action.add_dish')} />
            <QuickAction href="/admin/promotions" icon={IconTag} label={t('admin.dashboard.action.new_promo')} />
            <QuickAction href="/admin/settings" icon={IconSettings} label={t('admin.dashboard.action.toggle_store')} />
            <QuickAction href="/admin/orders" icon={IconOrders} label={t('admin.dashboard.action.view_orders')} />
          </div>
        </AdminCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminCard
            title={t('admin.dashboard.recent_orders')}
            action={<Link href="/admin/orders" className="text-[13px] font-semibold text-brand-500 transition hover:text-brand-600">{t('admin.dashboard.recent_orders.view_all')} →</Link>}
            noPad
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3 text-left">{t('admin.table.code')}</th>
                    <th className="px-5 py-3 text-left">{t('admin.table.customer')}</th>
                    <th className="px-5 py-3 text-right">{t('admin.table.amount')}</th>
                    <th className="px-5 py-3 text-left">{t('admin.table.status')}</th>
                    <th className="px-5 py-3 text-right">{t('admin.table.time')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.recentOrders.map(order => (
                    <tr key={order.code} className="border-t border-gray-100 transition hover:bg-gray-50">
                      <td className="px-5 py-3"><Link href={`/admin/orders/${order.code}`} className="font-mono text-[12px] text-gray-900 hover:text-brand-600">{order.code}</Link></td>
                      <td className="px-5 py-3 text-gray-700">{order.customer}</td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatCurrency(order.amount, order.currency, locale)}</td>
                      <td className="px-5 py-3"><StatusBadge status={order.status} /></td>
                      <td className="px-5 py-3 text-right text-[13px] text-gray-500">{relativeTime(order.createdAt, DATE_LOCALE[locale])}</td>
                    </tr>
                  ))}
                  {data && data.recentOrders.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-gray-400">—</td></tr>}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>

        <AdminCard title={t('admin.dashboard.top_dishes')}>
          <ul className="space-y-3.5">
            {data?.topDishes.map((dish, index) => (
              <li key={dish.dishId} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-500">{index + 1}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-gray-900">{dish.name}</div>
                  <div className="text-[12px] text-gray-500">{dish.orders.toLocaleString(DATE_LOCALE[locale])} {t('admin.nav.orders').toLocaleLowerCase(DATE_LOCALE[locale])}</div>
                </div>
                <div className="text-sm font-semibold text-gray-900">{formatCurrency(dish.revenue, currency, locale)}</div>
              </li>
            ))}
            {data && data.topDishes.length === 0 && <li className="py-10 text-center text-sm text-gray-400">—</li>}
          </ul>
        </AdminCard>
      </div>
    </>
  )
}

function QuickAction({ href, icon: Icon, label }: {
  href: string
  icon: (props: React.SVGProps<SVGSVGElement>) => React.JSX.Element
  label: string
}) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 transition hover:border-brand-200 hover:bg-brand-25">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-500"><Icon className="h-4 w-4" /></span>
      <span className="flex-1 font-medium">{label}</span>
      <span className="text-gray-300">→</span>
    </Link>
  )
}
