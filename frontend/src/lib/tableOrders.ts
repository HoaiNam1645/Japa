import { api } from './api'

export type TableOrderStatus = 'ordering' | 'submitted' | 'payment_requested' | 'completed' | 'cancelled'

export interface TableOrderItemRecord {
  id: string
  dishId: string
  name: string
  image: string | null
  unitPrice: number
  quantity: number
  options: unknown
  note: string | null
  lineTotal: number
  createdAt: string
}

export interface TableOrderSession {
  id: string
  code: string
  status: TableOrderStatus
  table: { id: number; number: number; name: string; token: string }
  guestName: string | null
  guestNote: string | null
  subtotal: number
  total: number
  currency: string
  paymentMethod: string | null
  openedAt: string
  firstSubmittedAt: string | null
  paymentRequestedAt: string | null
  completedAt: string | null
  items: TableOrderItemRecord[]
}

export interface TableQrRecord {
  id: number
  number: number
  name: string
  active: boolean
  orderUrl: string
  qrImageUrl: string
  downloadUrl: string
}

export interface TableRevenue {
  from: string
  to: string
  total: number
  orders: number
  average: number
  byPayment: Array<{ method: string | null; total: number; orders: number }>
}

export function openTableSession(token: string, sessionId?: string | null) {
  const query = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ''
  return api<{ session: TableOrderSession }>(`/table-orders/t/${encodeURIComponent(token)}${query}`)
}

export function submitTableItems(token: string, input: {
  session_id: string
  guest_name?: string
  guest_note?: string
  items: Array<{
    dish_id: string
    quantity: number
    options?: Array<{ option_id: string; value_id: string }>
    note?: string
  }>
}) {
  return api<{ session: TableOrderSession }>(`/table-orders/t/${encodeURIComponent(token)}/items`, {
    method: 'POST',
    body: input,
  })
}

export function requestTablePayment(token: string, sessionId: string) {
  return api<{ session: TableOrderSession }>(`/table-orders/t/${encodeURIComponent(token)}/payment-request`, {
    method: 'POST',
    body: { session_id: sessionId },
  })
}

export function listActiveTableOrders() {
  return api<{ sessions: TableOrderSession[] }>('/table-orders/admin/active')
}

export function listTableOrderHistory(filters: {
  tableNumber?: number
  from?: string
  to?: string
  page?: number
  limit?: number
} = {}) {
  const params = new URLSearchParams()
  if (filters.tableNumber) params.set('table_number', String(filters.tableNumber))
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))
  return api<{
    sessions: TableOrderSession[]
    pagination: { page: number; limit: number; total: number; pages: number }
  }>(`/table-orders/admin/history?${params}`)
}

export function completeTableOrder(sessionId: string, paymentMethod: 'cash' | 'card' | 'bank_transfer') {
  return api<{ session: TableOrderSession }>(`/table-orders/admin/${sessionId}/complete`, {
    method: 'POST',
    body: { payment_method: paymentMethod },
  })
}

export function getTableRevenue(from?: string, to?: string) {
  const params = new URLSearchParams()
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  return api<TableRevenue>(`/table-orders/admin/revenue${params.size ? `?${params}` : ''}`)
}

export function listTableQrCodes() {
  return api<{ tables: TableQrRecord[] }>('/table-orders/admin/tables')
}
