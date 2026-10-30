'use client'

import { useEffect, useState } from 'react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import { listTableQrCodes, type TableQrRecord } from '@/lib/tableOrders'

export default function TableQrAdminPage() {
  const [tables, setTables] = useState<TableQrRecord[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    listTableQrCodes().then(result => setTables(result.tables)).catch(err => setError(err instanceof Error ? err.message : 'Không thể tải mã QR.'))
  }, [])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Mã QR gọi món tại bàn"
        subtitle="200 mã cố định. Tải từng mã để dán đúng bàn hoặc tải ZIP toàn bộ."
        actions={(
          <div className="flex flex-wrap gap-2">
            <a href="/api/table-orders/admin/qr-download.zip" className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">Tải hàng loạt ZIP</a>
            <button onClick={() => window.print()} className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white">In / lưu PDF 200 mã</button>
          </div>
        )}
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="qr-print-area grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {tables.map(table => (
          <article key={table.id} className="break-inside-avoid rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm print:rounded-none print:shadow-none">
            <div className="text-xl font-bold text-gray-900">JAPA · BÀN {table.number}</div>
            <div className="mx-auto mt-3 aspect-square w-full max-w-48 overflow-hidden bg-white"><img src={table.qrImageUrl} alt={`Mã QR bàn ${table.number}`} className="h-full w-full" /></div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Quét để gọi món</p>
            <a href={table.downloadUrl} className="mt-3 inline-flex min-h-9 items-center justify-center rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-600 print:hidden">Tải mã bàn {table.number}</a>
          </article>
        ))}
      </div>
    </div>
  )
}
