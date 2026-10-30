import { Router } from 'express'
import { getDashboard } from '@/api/admin.dashboard.api'
import { requireAuth } from '@/middleware/auth'
import { requirePermission } from '@/middleware/permission'
import { definePermission } from '@/lib/permissionRegistry'
import { ah } from '@/lib/asyncHandler'

definePermission('dashboard.read', {
  method: 'GET',
  path: '/api/admin/dashboard',
  module: 'dashboard',
  description: 'Xem số liệu tổng quan nhà hàng',
})

export const adminDashboardRouter = Router()

adminDashboardRouter.get('/', requireAuth, requirePermission('dashboard.read'), ah(getDashboard))
