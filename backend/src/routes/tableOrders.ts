import { Router } from 'express'
import * as tableOrdersApi from '@/api/tableOrders.api'
import { ah } from '@/lib/asyncHandler'
import { requireAuth } from '@/middleware/auth'
import { requirePermission } from '@/middleware/permission'
import { definePermission } from '@/lib/permissionRegistry'

definePermission('table_orders.admin.view', {
  method: 'GET', path: '/api/table-orders/admin/active',
  module: 'orders', description: 'Xem danh sách bàn đang gọi món',
})
definePermission('table_orders.admin.complete', {
  method: 'POST', path: '/api/table-orders/admin/:id/complete',
  module: 'orders', description: 'Xác nhận thanh toán và hoàn thành bàn',
})
definePermission('table_orders.admin.revenue', {
  method: 'GET', path: '/api/table-orders/admin/revenue',
  module: 'reports', description: 'Xem doanh thu gọi món tại bàn',
})
definePermission('table_orders.admin.qr', {
  method: 'GET', path: '/api/table-orders/admin/tables',
  module: 'orders', description: 'Xem và in mã QR bàn',
})
definePermission('table_orders.admin.history', {
  method: 'GET', path: '/api/table-orders/admin/history',
  module: 'reports', description: 'Xem lịch sử gọi món theo từng bàn',
})

export const tableOrdersRouter = Router()

tableOrdersRouter.get('/qr/:token.svg', ah(tableOrdersApi.qrSvg))
tableOrdersRouter.get('/qr/:token/download', ah(tableOrdersApi.downloadQr))

tableOrdersRouter.get('/admin/active', requireAuth, requirePermission('table_orders.admin.view'), ah(tableOrdersApi.listActive))
tableOrdersRouter.get('/admin/revenue', requireAuth, requirePermission('table_orders.admin.revenue'), ah(tableOrdersApi.revenue))
tableOrdersRouter.get('/admin/history', requireAuth, requirePermission('table_orders.admin.history'), ah(tableOrdersApi.history))
tableOrdersRouter.get('/admin/tables', requireAuth, requirePermission('table_orders.admin.qr'), ah(tableOrdersApi.listTables))
tableOrdersRouter.get('/admin/qr-download.zip', requireAuth, requirePermission('table_orders.admin.qr'), ah(tableOrdersApi.downloadAllQr))
tableOrdersRouter.post('/admin/:id/complete', requireAuth, requirePermission('table_orders.admin.complete'), ah(tableOrdersApi.complete))

tableOrdersRouter.get('/t/:token', ah(tableOrdersApi.open))
tableOrdersRouter.post('/t/:token/items', ah(tableOrdersApi.addItems))
tableOrdersRouter.post('/t/:token/payment-request', ah(tableOrdersApi.requestPayment))
