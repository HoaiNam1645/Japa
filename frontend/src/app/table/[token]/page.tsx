import TableOrderExperience from '@/components/TableOrderExperience'

export const metadata = {
  title: 'Gọi món tại bàn | JAPA',
  robots: { index: false, follow: false },
}

export default async function TableOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <TableOrderExperience token={token} />
}
