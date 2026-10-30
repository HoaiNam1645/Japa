import type { Request, Response } from 'express'
import { prisma } from '@/lib/prisma'

const VN_OFFSET_MS = 7 * 60 * 60 * 1000
const REVENUE_STATUSES = ['paid', 'preparing', 'delivering', 'completed'] as const

function vnDayStart(daysFromToday = 0): Date {
  const shifted = new Date(Date.now() + VN_OFFSET_MS)
  const shiftedStart = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() + daysFromToday,
  )
  return new Date(shiftedStart - VN_OFFSET_MS)
}

function dateKey(date: Date): string {
  return new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10)
}

export async function getDashboard(_req: Request, res: Response) {
  const todayStart = vnDayStart(0)
  const tomorrowStart = vnDayStart(1)
  const yesterdayStart = vnDayStart(-1)
  const sevenDaysStart = vnDayStart(-6)
  const previousSevenDaysStart = vnDayStart(-13)

  const store = await prisma.storeSettings.findUnique({
    where: { id: 1 },
    select: { defaultCurrency: true },
  })
  const currency = store?.defaultCurrency ?? 'VND'
  const revenueWhere = { status: { in: [...REVENUE_STATUSES] }, currency }

  const [
    ordersToday,
    ordersYesterday,
    revenueToday,
    revenueYesterday,
    pendingPayment,
    newCustomers7d,
    newCustomersPrevious7d,
    recentOrders,
    revenueOrders7d,
    topDishesRaw,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: todayStart, lt: tomorrowStart } } }),
    prisma.order.count({ where: { createdAt: { gte: yesterdayStart, lt: todayStart } } }),
    prisma.order.aggregate({
      where: { ...revenueWhere, createdAt: { gte: todayStart, lt: tomorrowStart } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { ...revenueWhere, createdAt: { gte: yesterdayStart, lt: todayStart } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { status: 'pending_payment' } }),
    prisma.user.count({ where: { role: 'customer', createdAt: { gte: sevenDaysStart, lt: tomorrowStart } } }),
    prisma.user.count({ where: { role: 'customer', createdAt: { gte: previousSevenDaysStart, lt: sevenDaysStart } } }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        code: true,
        contactName: true,
        total: true,
        currency: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.order.findMany({
      where: { ...revenueWhere, createdAt: { gte: sevenDaysStart, lt: tomorrowStart } },
      select: { total: true, createdAt: true },
    }),
    prisma.orderItem.groupBy({
      by: ['dishId'],
      where: { order: revenueWhere },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 4,
    }),
  ])

  const dishIds = topDishesRaw.map(item => item.dishId)
  const dishes = dishIds.length
    ? await prisma.dish.findMany({
        where: { id: { in: dishIds } },
        select: { id: true, nameVi: true, imageUrl: true },
      })
    : []
  const dishMap = new Map(dishes.map(dish => [dish.id.toString(), dish]))

  const revenueByDay = new Map<string, number>()
  for (const order of revenueOrders7d) {
    const key = dateKey(order.createdAt)
    revenueByDay.set(key, (revenueByDay.get(key) ?? 0) + Number(order.total))
  }
  const revenue7d = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sevenDaysStart.getTime() + index * 24 * 60 * 60 * 1000)
    const key = dateKey(date)
    return { date: key, revenue: revenueByDay.get(key) ?? 0 }
  })

  res.json({
    currency,
    metrics: {
      ordersToday,
      ordersYesterday,
      revenueToday: Number(revenueToday._sum.total ?? 0),
      revenueYesterday: Number(revenueYesterday._sum.total ?? 0),
      pendingPayment,
      newCustomers7d,
      newCustomersPrevious7d,
    },
    revenue7d,
    recentOrders: recentOrders.map(order => ({
      code: order.code,
      customer: order.contactName,
      amount: Number(order.total),
      currency: order.currency,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
    })),
    topDishes: topDishesRaw.map(item => {
      const dish = dishMap.get(item.dishId.toString())
      return {
        dishId: item.dishId.toString(),
        name: dish?.nameVi ?? '(deleted)',
        imageUrl: dish?.imageUrl ?? null,
        orders: item._sum.quantity ?? 0,
        revenue: Number(item._sum.lineTotal ?? 0),
      }
    }),
  })
}
