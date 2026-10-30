import TableOrderExperience from '@/components/TableOrderExperience'

export default async function TableOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <TableOrderExperience token={token} />
}
