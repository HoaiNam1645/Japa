import type { Request, Response } from 'express'
import { randomBytes } from 'crypto'
import archiver from 'archiver'
import { Prisma, TableSessionStatus } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { BadRequest, NotFound } from '@/lib/errors'
import { createNotification } from '@/lib/notifications'
import { env } from '@/config/env'

const ACTIVE_STATUSES: TableSessionStatus[] = ['ordering', 'submitted', 'payment_requested']

const tokenSchema = z.string().trim().min(32).max(64)
const idSchema = z.union([z.string(), z.number()]).transform(value => BigInt(value))
const optionSchema = z.object({
  option_id: idSchema,
  value_id: idSchema,
})
const orderItemSchema = z.object({
  dish_id: idSchema,
  quantity: z.number().int().min(1).max(30),
  options: z.array(optionSchema).max(8).default([]),
  note: z.string().trim().max(255).optional(),
})
const submitSchema = z.object({
  session_id: idSchema,
  guest_name: z.string().trim().max(100).optional(),
  guest_note: z.string().trim().max(500).optional(),
  items: z.array(orderItemSchema).min(1).max(80),
})
const paymentRequestSchema = z.object({
  session_id: idSchema,
})
const completeSchema = z.object({
  payment_method: z.enum(['cash', 'card', 'bank_transfer']).default('cash'),
})
const historyQuerySchema = z.object({
  table_number: z.coerce.number().int().min(1).max(200).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
})

function makeSessionCode(tableNumber: number) {
  const suffix = randomBytes(3).toString('hex').toUpperCase()
  return `TB${String(tableNumber).padStart(3, '0')}-${suffix}`
}

type QrRenderer = {
  toString: (value: string, options: Record<string, unknown>) => Promise<string>
}

function qrRenderer(): QrRenderer {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('qrcode') as QrRenderer
}

function renderTableQr(token: string) {
  return qrRenderer().toString(`${env.PUBLIC_APP_URL}/table/${token}`, {
    type: 'svg',
    width: 480,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark: '#170b07', light: '#fffaf0' },
  })
}

function shapeSession(session: Prisma.TableOrderSessionGetPayload<{ include: { table: true; items: true } }>) {
  return {
    id: session.id.toString(),
    code: session.code,
    status: session.status,
    table: {
      id: session.table.id,
      number: session.table.tableNumber,
      name: session.table.name,
      token: session.table.qrToken,
    },
    guestName: session.guestName,
    guestNote: session.guestNote,
    subtotal: Number(session.subtotal),
    total: Number(session.total),
    currency: session.currency,
    paymentMethod: session.paymentMethod,
    openedAt: session.openedAt.toISOString(),
    firstSubmittedAt: session.firstSubmittedAt?.toISOString() ?? null,
    paymentRequestedAt: session.paymentRequestedAt?.toISOString() ?? null,
    completedAt: session.completedAt?.toISOString() ?? null,
    items: session.items.map(item => ({
      id: item.id.toString(),
      dishId: item.dishId.toString(),
      name: item.dishName,
      image: item.dishImageUrl,
      unitPrice: Number(item.unitPrice),
      quantity: item.quantity,
      options: item.optionsJson,
      note: item.note,
      lineTotal: Number(item.lineTotal),
      createdAt: item.createdAt.toISOString(),
    })),
  }
}

async function loadTable(token: string) {
  const table = await prisma.restaurantTable.findUnique({ where: { qrToken: token } })
  if (!table || !table.isActive) throw NotFound('Mã QR bàn không hợp lệ hoặc đã bị khóa.')
  return table
}

async function loadSession(sessionId: bigint, tableId: number) {
  const session = await prisma.tableOrderSession.findFirst({
    where: { id: sessionId, tableId },
    include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
  })
  if (!session) throw NotFound('Không tìm thấy phiên gọi món của bàn này.')
  return session
}

export async function open(req: Request, res: Response) {
  const token = tokenSchema.parse(req.params.token)
  const table = await loadTable(token)
  const requestedSessionId = req.query.session_id ? idSchema.parse(req.query.session_id) : null

  if (requestedSessionId) {
    const session = await loadSession(requestedSessionId, table.id)
    return res.json({ session: shapeSession(session) })
  }

  const session = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM restaurant_tables WHERE id = ${table.id} FOR UPDATE`
    const active = await tx.tableOrderSession.findFirst({
      where: { tableId: table.id, status: { in: ACTIVE_STATUSES } },
      orderBy: { openedAt: 'desc' },
      include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
    })
    if (active) return active
    return tx.tableOrderSession.create({
      data: {
        tableId: table.id,
        code: makeSessionCode(table.tableNumber),
        currency: 'VND',
      },
      include: { table: true, items: true },
    })
  })

  return res.json({ session: shapeSession(session) })
}

async function priceItems(items: z.infer<typeof orderItemSchema>[]) {
  const dishIds = [...new Set(items.map(item => item.dish_id.toString()))].map(BigInt)
  const dishes = await prisma.dish.findMany({
    where: { id: { in: dishIds }, isAvailable: true },
    include: { options: { include: { values: { where: { isActive: true } } } } },
  })
  const byId = new Map(dishes.map(dish => [dish.id.toString(), dish]))

  return items.map(item => {
    const dish = byId.get(item.dish_id.toString())
    if (!dish) throw BadRequest('Món ăn không tồn tại hoặc đang tạm hết.', 'DISH_UNAVAILABLE')

    let price = Number(dish.price)
    const options: Array<Record<string, string | number>> = []
    const usedOptions = new Set<string>()
    for (const selected of item.options) {
      const option = dish.options.find(row => row.id === selected.option_id)
      const value = option?.values.find(row => row.id === selected.value_id)
      if (!option || !value) throw BadRequest('Tùy chọn món không hợp lệ.', 'INVALID_OPTION')
      if (option.type === 'single' && usedOptions.has(option.id.toString())) {
        throw BadRequest('Mỗi nhóm tùy chọn chỉ được chọn một giá trị.', 'INVALID_OPTION')
      }
      usedOptions.add(option.id.toString())
      price += Number(value.priceDelta)
      options.push({
        option_id: option.id.toString(),
        value_id: value.id.toString(),
        label: `${option.nameVi}: ${value.labelVi}`,
        price_delta: Number(value.priceDelta),
      })
    }
    for (const option of dish.options) {
      if (option.isRequired && !usedOptions.has(option.id.toString())) {
        throw BadRequest(`Vui lòng chọn ${option.nameVi}.`, 'REQUIRED_OPTION_MISSING')
      }
    }

    const unitPrice = Math.round(price)
    return {
      dishId: dish.id,
      dishName: dish.nameVi,
      dishImageUrl: dish.imageUrl,
      unitPrice,
      quantity: item.quantity,
      optionsJson: options as Prisma.InputJsonValue,
      note: item.note ?? null,
      lineTotal: unitPrice * item.quantity,
    }
  })
}

export async function addItems(req: Request, res: Response) {
  const token = tokenSchema.parse(req.params.token)
  const table = await loadTable(token)
  const body = submitSchema.parse(req.body)
  const priced = await priceItems(body.items)

  const session = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM table_order_sessions WHERE id = ${body.session_id} FOR UPDATE`
    const current = await tx.tableOrderSession.findFirst({
      where: { id: body.session_id, tableId: table.id },
    })
    if (!current) throw NotFound('Không tìm thấy phiên gọi món.')
    if (!['ordering', 'submitted'].includes(current.status)) {
      throw BadRequest('Bàn đang chờ thanh toán, không thể thêm món.', 'TABLE_SESSION_LOCKED')
    }

    await tx.tableOrderItem.createMany({
      data: priced.map(item => ({ ...item, sessionId: current.id })),
    })
    const aggregate = await tx.tableOrderItem.aggregate({
      where: { sessionId: current.id },
      _sum: { lineTotal: true },
    })
    const total = Number(aggregate._sum.lineTotal ?? 0)
    await tx.tableOrderSession.update({
      where: { id: current.id },
      data: {
        status: 'submitted',
        guestName: body.guest_name || current.guestName,
        guestNote: body.guest_note || current.guestNote,
        subtotal: total,
        total,
        firstSubmittedAt: current.firstSubmittedAt ?? new Date(),
      },
    })
    return tx.tableOrderSession.findUniqueOrThrow({
      where: { id: current.id },
      include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
    })
  })

  void createNotification({
    type: 'order_created',
    entityType: 'table_order',
    entityId: session.id,
    actionUrl: '/admin/table-orders',
    metadata: { code: session.code, tableNumber: table.tableNumber, total: Number(session.total) },
  })

  return res.status(201).json({ session: shapeSession(session) })
}

export async function requestPayment(req: Request, res: Response) {
  const token = tokenSchema.parse(req.params.token)
  const table = await loadTable(token)
  const body = paymentRequestSchema.parse(req.body)
  const current = await prisma.tableOrderSession.findFirst({
    where: { id: body.session_id, tableId: table.id },
  })
  if (!current) throw NotFound('Không tìm thấy phiên gọi món.')
  if (current.status !== 'submitted') throw BadRequest('Bàn chưa có món hoặc đã yêu cầu thanh toán.', 'INVALID_TABLE_STATUS')

  const session = await prisma.tableOrderSession.update({
    where: { id: current.id },
    data: { status: 'payment_requested', paymentRequestedAt: new Date() },
    include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
  })
  return res.json({ session: shapeSession(session) })
}

export async function listActive(req: Request, res: Response) {
  const sessions = await prisma.tableOrderSession.findMany({
    where: { status: { in: ACTIVE_STATUSES }, items: { some: {} } },
    include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
    orderBy: [{ paymentRequestedAt: 'desc' }, { firstSubmittedAt: 'asc' }],
  })
  return res.json({ sessions: sessions.map(shapeSession) })
}

export async function history(req: Request, res: Response) {
  const query = historyQuerySchema.parse(req.query)
  const completedAt = query.from || query.to ? {
    ...(query.from ? { gte: new Date(query.from) } : {}),
    ...(query.to ? { lte: new Date(query.to) } : {}),
  } : undefined
  const where: Prisma.TableOrderSessionWhereInput = {
    status: { in: ['completed', 'cancelled'] },
    ...(query.table_number ? { table: { tableNumber: query.table_number } } : {}),
    ...(completedAt ? { completedAt } : {}),
  }
  const [sessions, total] = await Promise.all([
    prisma.tableOrderSession.findMany({
      where,
      include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
      orderBy: [{ completedAt: 'desc' }, { createdAt: 'desc' }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.tableOrderSession.count({ where }),
  ])
  return res.json({
    sessions: sessions.map(shapeSession),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.max(1, Math.ceil(total / query.limit)),
    },
  })
}

export async function complete(req: Request, res: Response) {
  const sessionId = idSchema.parse(req.params.id)
  const body = completeSchema.parse(req.body ?? {})
  const current = await prisma.tableOrderSession.findUnique({ where: { id: sessionId } })
  if (!current) throw NotFound('Không tìm thấy bàn cần hoàn thành.')
  if (!['submitted', 'payment_requested'].includes(current.status)) {
    throw BadRequest('Phiên bàn này không thể hoàn thành.', 'INVALID_TABLE_STATUS')
  }

  const session = await prisma.tableOrderSession.update({
    where: { id: sessionId },
    data: {
      status: 'completed',
      paymentMethod: body.payment_method,
      completedAt: new Date(),
      completedBy: req.user ? BigInt(req.user.sub) : null,
    },
    include: { table: true, items: { orderBy: { createdAt: 'asc' } } },
  })
  return res.json({ session: shapeSession(session) })
}

export async function revenue(req: Request, res: Response) {
  const from = typeof req.query.from === 'string' ? new Date(req.query.from) : new Date(new Date().setHours(0, 0, 0, 0))
  const to = typeof req.query.to === 'string' ? new Date(req.query.to) : new Date()
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) throw BadRequest('Khoảng ngày không hợp lệ.')

  const [summary, byPayment] = await Promise.all([
    prisma.tableOrderSession.aggregate({
      where: { status: 'completed', completedAt: { gte: from, lte: to } },
      _sum: { total: true },
      _count: { id: true },
      _avg: { total: true },
    }),
    prisma.tableOrderSession.groupBy({
      by: ['paymentMethod'],
      where: { status: 'completed', completedAt: { gte: from, lte: to } },
      _sum: { total: true },
      _count: { id: true },
    }),
  ])
  return res.json({
    from: from.toISOString(),
    to: to.toISOString(),
    total: Number(summary._sum.total ?? 0),
    orders: summary._count.id,
    average: Number(summary._avg.total ?? 0),
    byPayment: byPayment.map(row => ({ method: row.paymentMethod, total: Number(row._sum.total ?? 0), orders: row._count.id })),
  })
}

export async function listTables(_req: Request, res: Response) {
  const tables = await prisma.restaurantTable.findMany({ orderBy: { tableNumber: 'asc' } })
  return res.json({
    tables: tables.map(table => ({
      id: table.id,
      number: table.tableNumber,
      name: table.name,
      active: table.isActive,
      orderUrl: `${env.PUBLIC_APP_URL}/table/${table.qrToken}`,
      qrImageUrl: `${env.PUBLIC_APP_URL}/api/table-orders/qr/${table.qrToken}.svg`,
      downloadUrl: `${env.PUBLIC_APP_URL}/api/table-orders/qr/${table.qrToken}/download`,
    })),
  })
}

export async function qrSvg(req: Request, res: Response) {
  const token = tokenSchema.parse(req.params.token)
  const table = await loadTable(token)
  const svg = await renderTableQr(table.qrToken)
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  return res.send(svg)
}

export async function downloadQr(req: Request, res: Response) {
  const token = tokenSchema.parse(req.params.token)
  const table = await loadTable(token)
  const svg = await renderTableQr(table.qrToken)
  const filename = `japa-ban-${String(table.tableNumber).padStart(3, '0')}.svg`
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  return res.send(svg)
}

export async function downloadAllQr(_req: Request, res: Response) {
  const tables = await prisma.restaurantTable.findMany({
    where: { isActive: true },
    orderBy: { tableNumber: 'asc' },
  })
  const files = await Promise.all(tables.map(async table => ({
    name: `japa-ban-${String(table.tableNumber).padStart(3, '0')}.svg`,
    content: await renderTableQr(table.qrToken),
  })))

  res.setHeader('Content-Type', 'application/zip')
  res.setHeader('Content-Disposition', 'attachment; filename="japa-200-ma-qr-ban.zip"')
  const archive = archiver('zip', { zlib: { level: 9 } })
  archive.on('error', error => res.destroy(error))
  archive.pipe(res)
  for (const file of files) archive.append(file.content, { name: file.name })
  await archive.finalize()
}
