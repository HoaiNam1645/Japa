'use client'

import { useEffect, useState } from 'react'
import { openTableSession, type TableOrderSession } from '@/lib/tableOrders'
import { formatCurrency } from '@/lib/currency'
import WagyuText from './WagyuText'

export default function TableInvoice({ token, sessionId }: { token: string; sessionId: string }) {
  const [session, setSession] = useState<TableOrderSession | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    openTableSession(token, sessionId)
      .then(result => setSession(result.session))
      .catch(err => setError(err instanceof Error ? err.message : 'Không thể tải hóa đơn.'))
  }, [sessionId, token])

  if (error) return <main className="min-h-screen grid place-items-center p-6">{error}</main>
  if (!session) return <main className="min-h-screen grid place-items-center p-6">Đang tải hóa đơn...</main>

  return (
    <main className="min-h-screen bg-neutral-200 px-3 py-8 text-neutral-900 print:bg-white print:p-0">
      <div className="invoice-sheet mx-auto max-w-[760px] bg-white p-6 shadow-xl sm:p-10 print:max-w-none print:shadow-none">
        <header className="flex items-start justify-between gap-5 border-b-2 border-neutral-900 pb-6">
          <div><div className="font-serif text-4xl font-bold tracking-[0.12em]">JAPA</div><div className="mt-1 text-xs uppercase tracking-[0.25em] text-neutral-500">Japanese Restaurant · Đà Nẵng</div></div>
          <div className="text-right"><h1 className="text-2xl font-bold">HÓA ĐƠN</h1><p className="mt-1 font-mono text-sm">{session.code}</p></div>
        </header>

        <section className="grid grid-cols-2 gap-5 border-b border-neutral-300 py-5 text-sm">
          <div><div className="text-neutral-500">Bàn</div><div className="font-bold">{session.table.name}</div></div>
          <div className="text-right"><div className="text-neutral-500">Thời gian</div><div>{new Date(session.completedAt ?? session.openedAt).toLocaleString('vi-VN')}</div></div>
          {session.guestName && <div><div className="text-neutral-500">Khách hàng</div><div>{session.guestName}</div></div>}
          <div className="text-right"><div className="text-neutral-500">Thanh toán</div><div className="capitalize">{session.paymentMethod?.replace('_', ' ') ?? 'Chưa xác nhận'}</div></div>
        </section>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead><tr className="border-b border-neutral-900 text-left"><th className="py-3">Món</th><th className="py-3 text-center">SL</th><th className="py-3 text-right">Đơn giá</th><th className="py-3 text-right">Thành tiền</th></tr></thead>
          <tbody>{session.items.map(item => <tr key={item.id} className="border-b border-neutral-200 align-top"><td className="py-3 pr-3"><div className="font-semibold"><WagyuText text={item.name} /></div>{Array.isArray(item.options) && item.options.length > 0 && <div className="mt-1 text-xs text-neutral-500">{item.options.map(option => typeof option === 'object' && option && 'label' in option ? String(option.label) : '').filter(Boolean).join(', ')}</div>}</td><td className="py-3 text-center">{item.quantity}</td><td className="py-3 text-right">{formatCurrency(item.unitPrice, session.currency, 'vi')}</td><td className="py-3 text-right font-medium">{formatCurrency(item.lineTotal, session.currency, 'vi')}</td></tr>)}</tbody>
        </table>

        <div className="ml-auto mt-6 max-w-xs space-y-2"><div className="flex justify-between"><span>Tạm tính</span><span>{formatCurrency(session.subtotal, session.currency, 'vi')}</span></div><div className="flex justify-between border-t-2 border-neutral-900 pt-3 text-xl font-bold"><span>TỔNG</span><span>{formatCurrency(session.total, session.currency, 'vi')}</span></div></div>
        <footer className="mt-12 border-t border-neutral-300 pt-6 text-center text-sm text-neutral-500"><p className="font-semibold text-neutral-700">Cảm ơn quý khách đã dùng bữa tại JAPA.</p><p className="mt-1">Hẹn gặp lại quý khách!</p></footer>
      </div>

      <div className="mx-auto mt-5 flex max-w-[760px] justify-end gap-3 print:hidden"><button onClick={() => window.history.back()} className="border border-neutral-400 bg-white px-5 py-3 font-semibold">Quay lại</button><button onClick={() => window.print()} className="bg-neutral-900 px-6 py-3 font-semibold text-white">Xuất / Lưu PDF</button></div>
    </main>
  )
}
