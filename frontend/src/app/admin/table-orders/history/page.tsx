'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import { formatCurrency } from '@/lib/currency'
import { listTableOrderHistory, type TableOrderSession } from '@/lib/tableOrders'

const paymentLabels: Record<string, string> = {
  cash: 'Tiền mặt',
  card: 'Thẻ',
  bank_transfer: 'Chuyển khoản',
}

export default function TableOrderHistoryPage() {
  const [sessions, setSessions] = useState<TableOrderSession[]>([])
  const [tableNumber, setTableNumber] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listTableOrderHistory({
        tableNumber: tableNumber ? Number(tableNumber) : undefined,
        from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
        to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
        page,
        limit: 30,
      })
      setSessions(result.sessions)
      setPages(result.pagination.pages)
      setTotal(result.pagination.total)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử bàn.')
    } finally {
      setLoading(false)
    }
  }, [from, page, tableNumber, to])

  useEffect(() => { void load() }, [load])

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Lịch sử Orders tại bàn" subtitle="Tra cứu từng lần phục vụ theo số bàn, thời gian và phương thức thanh toán." />

      <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-4">
        <label className="text-sm text-gray-600">Số bàn<input type="number" min="1" max="200" value={tableNumber} onChange={event => { setTableNumber(event.target.value); setPage(1) }} placeholder="Tất cả bàn" className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-brand-500" /></label>
        <label className="text-sm text-gray-600">Từ ngày<input type="date" value={from} onChange={event => { setFrom(event.target.value); setPage(1) }} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-brand-500" /></label>
        <label className="text-sm text-gray-600">Đến ngày<input type="date" value={to} onChange={event => { setTo(event.target.value); setPage(1) }} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-brand-500" /></label>
        <div className="flex items-end"><button type="button" onClick={() => { setTableNumber(''); setFrom(''); setTo(''); setPage(1) }} className="min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100">Xóa bộ lọc</button></div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4 text-sm text-gray-500">{total} phiên đã hoàn thành</div>
        {loading ? <div className="grid min-h-64 place-items-center text-gray-500">Đang tải lịch sử...</div> : sessions.length === 0 ? <div className="grid min-h-64 place-items-center text-gray-500">Không có phiên bàn phù hợp.</div> : (
          <div className="divide-y divide-gray-200">
            {sessions.map(session => {
              const expanded = openId === session.id
              return (
                <article key={session.id}>
                  <button type="button" onClick={() => setOpenId(expanded ? null : session.id)} className="grid w-full gap-3 px-5 py-4 text-left transition hover:bg-gray-50 sm:grid-cols-[120px_1fr_180px_160px_32px] sm:items-center">
                    <div><div className="text-lg font-bold text-gray-900">{session.table.name}</div><div className="text-xs text-gray-400">{session.code}</div></div>
                    <div><div className="text-sm font-medium text-gray-700">{new Date(session.completedAt ?? session.openedAt).toLocaleString('vi-VN')}</div><div className="mt-1 text-xs text-gray-500">{session.items.reduce((sum, item) => sum + item.quantity, 0)} món · {paymentLabels[session.paymentMethod ?? ''] ?? session.paymentMethod ?? 'Chưa xác định'}</div></div>
                    <div className="font-bold text-gray-900">{formatCurrency(session.total, session.currency, 'vi')}</div>
                    <div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{session.status === 'completed' ? 'Đã hoàn thành' : 'Đã hủy'}</span></div>
                    <span className={`text-gray-400 transition ${expanded ? 'rotate-180' : ''}`}>⌄</span>
                  </button>

                  {expanded && (
                    <div className="border-t border-gray-100 bg-gray-50 px-5 py-5">
                      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                        <table className="w-full min-w-[620px] text-sm"><thead><tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400"><th className="px-4 py-3">Món</th><th className="px-4 py-3 text-center">SL</th><th className="px-4 py-3 text-right">Đơn giá</th><th className="px-4 py-3 text-right">Thành tiền</th></tr></thead><tbody>{session.items.map(item => <tr key={item.id} className="border-b border-gray-100 last:border-0"><td className="px-4 py-3 font-medium text-gray-900">{item.name}</td><td className="px-4 py-3 text-center">{item.quantity}</td><td className="px-4 py-3 text-right">{formatCurrency(item.unitPrice, session.currency, 'vi')}</td><td className="px-4 py-3 text-right font-semibold">{formatCurrency(item.lineTotal, session.currency, 'vi')}</td></tr>)}</tbody></table>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div className="text-sm text-gray-500">Mở bàn: {new Date(session.openedAt).toLocaleString('vi-VN')}</div><Link href={`/table/${session.table.token}/invoice?session=${session.id}`} target="_blank" className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100">Xem / xuất hóa đơn</Link></div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>

      {pages > 1 && <div className="flex items-center justify-center gap-3"><button disabled={page <= 1} onClick={() => setPage(current => current - 1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40">Trước</button><span className="text-sm text-gray-600">Trang {page}/{pages}</span><button disabled={page >= pages} onClick={() => setPage(current => current + 1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40">Sau</button></div>}
    </div>
  )
}
