import TableInvoice from '@/components/TableInvoice'

export const metadata = {
  title: 'Hóa đơn tại bàn | JAPA',
  robots: { index: false, follow: false },
}

export default async function TableInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ session?: string }>
}) {
  const [{ token }, query] = await Promise.all([params, searchParams])
  if (!query.session) return <main className="min-h-screen grid place-items-center p-6">Thiếu mã phiên hóa đơn.</main>
  return <TableInvoice token={token} sessionId={query.session} />
}
