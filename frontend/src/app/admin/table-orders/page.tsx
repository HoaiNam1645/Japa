'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import { formatCurrency } from '@/lib/currency'
import { completeTableOrder, getTableRevenue, listActiveTableOrders, type TableOrderSession, type TableRevenue } from '@/lib/tableOrders'

const paymentLabels = { cash: 'Tiền mặt', card: 'Thẻ', bank_transfer: 'Chuyển khoản' }

export default function TableOrdersAdminPage() {
  const [sessions, setSessions] = useState<TableOrderSession[]>([])
  const [revenue, setRevenue] = useState<TableRevenue | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'bank_transfer'>('cash')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    try {
      const [active, today] = await Promise.all([listActiveTableOrders(), getTableRevenue()])
      setSessions(active.sessions)
      setRevenue(today)
      setActiveId(current => active.sessions.some(row => row.id === current) ? current : active.sessions[0]?.id ?? null)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải đơn tại bàn.')
    } finally {
      if (!quiet) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => void load(true), 5000)
    return () => window.clearInterval(timer)
  }, [load])

  const active = useMemo(() => sessions.find(row => row.id === activeId) ?? null, [activeId, sessions])

  async function complete() {
    if (!active) return
    if (!window.confirm(`Xác nhận ${active.table.name} đã thanh toán và hoàn thành?`)) return
    setBusy(true)
    try {
      await completeTableOrder(active.id, paymentMethod)
      await load(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể hoàn thành bàn.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Orders tại bàn" subtitle="Các bàn chỉ xuất hiện sau khi khách gửi món." actions={<div className="flex flex-wrap gap-2"><Link href="/admin/table-orders/history" className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700">Lịch sử bàn</Link><Link href="/admin/table-orders/qr" className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white">Quản lý 200 mã QR</Link></div>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5"><div className="text-sm text-gray-500">Bàn đang phục vụ</div><div className="mt-2 text-3xl font-bold text-gray-900">{sessions.length}</div></div>
        <div className="rounded-xl border border-gray-200 bg-white p-5"><div className="text-sm text-gray-500">Doanh thu bàn hôm nay</div><div className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(revenue?.total ?? 0, 'VND', 'vi')}</div></div>
        <div className="rounded-xl border border-gray-200 bg-white p-5"><div className="text-sm text-gray-500">Bàn hoàn thành hôm nay</div><div className="mt-2 text-3xl font-bold text-gray-900">{revenue?.orders ?? 0}</div></div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex gap-2 overflow-x-auto border-b border-gray-200 bg-gray-50 p-3">
          {sessions.map(session => (
            <button key={session.id} onClick={() => setActiveId(session.id)} className={`relative shrink-0 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${activeId === session.id ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'}`}>
              {session.table.name}
              <span className="ml-2 text-xs font-normal opacity-60">{session.items.reduce((sum, item) => sum + item.quantity, 0)} món</span>
              {session.status === 'payment_requested' && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-orange-500 ring-2 ring-white" />}
            </button>
          ))}
          {!loading && sessions.length === 0 && <div className="px-3 py-2 text-sm text-gray-500">Chưa có bàn nào gửi món.</div>}
        </div>

        {active ? (
          <div className="grid lg:grid-cols-[1fr_320px]">
            <div className="p-4 sm:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div><div className="text-xs font-semibold uppercase tracking-wider text-gray-400">{active.code}</div><h2 className="mt-1 text-2xl font-bold text-gray-900">{active.table.name}</h2><p className="mt-1 text-sm text-gray-500">Mở lúc {new Date(active.openedAt).toLocaleString('vi-VN')}</p></div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active.status === 'payment_requested' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{active.status === 'payment_requested' ? 'Đang chờ thanh toán' : 'Đang phục vụ'}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm"><thead><tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400"><th className="pb-3">Món</th><th className="pb-3 text-center">SL</th><th className="pb-3 text-right">Đơn giá</th><th className="pb-3 text-right">Thành tiền</th></tr></thead><tbody>{active.items.map(item => <tr key={item.id} className="border-b border-gray-100"><td className="py-4"><div className="font-semibold text-gray-900">{item.name}</div>{Array.isArray(item.options) && item.options.length > 0 && <div className="mt-1 text-xs text-gray-500">{item.options.map(option => typeof option === 'object' && option && 'label' in option ? String(option.label) : '').filter(Boolean).join(', ')}</div>}{item.note && <div className="mt-1 text-xs text-orange-600">Ghi chú: {item.note}</div>}</td><td className="py-4 text-center font-medium">{item.quantity}</td><td className="py-4 text-right">{formatCurrency(item.unitPrice, active.currency, 'vi')}</td><td className="py-4 text-right font-semibold">{formatCurrency(item.lineTotal, active.currency, 'vi')}</td></tr>)}</tbody></table>
              </div>
            </div>

            <aside className="border-t border-gray-200 bg-gray-50 p-5 lg:border-l lg:border-t-0">
              <div className="rounded-xl bg-white p-5 shadow-sm"><div className="text-sm text-gray-500">Tổng thanh toán</div><div className="mt-2 text-3xl font-bold text-gray-900">{formatCurrency(active.total, active.currency, 'vi')}</div>{active.guestName && <div className="mt-4 text-sm"><span className="text-gray-500">Khách: </span><span className="font-medium">{active.guestName}</span></div>}{active.guestNote && <div className="mt-2 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">{active.guestNote}</div>}</div>
              <label className="mt-5 block text-sm font-semibold text-gray-700">Phương thức thanh toán</label>
              <select value={paymentMethod} onChange={event => setPaymentMethod(event.target.value as typeof paymentMethod)} className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm">{Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
              <button onClick={complete} disabled={busy} className="mt-4 w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">{busy ? 'Đang xử lý...' : 'Xác nhận thanh toán & hoàn thành'}</button>
              <Link href={`/table/${active.table.token}/invoice?session=${active.id}`} target="_blank" className="mt-3 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50">Xem / xuất hóa đơn PDF</Link>
            </aside>
          </div>
        ) : <div className="grid min-h-72 place-items-center p-8 text-center text-gray-500">{loading ? 'Đang tải danh sách bàn...' : 'Khi khách gửi món, bàn sẽ xuất hiện tại đây.'}</div>}
      </div>
    </div>
  )
}
