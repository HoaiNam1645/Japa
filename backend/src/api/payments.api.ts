import type { Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { env } from '@/config/env'
import { prisma } from '@/lib/prisma'
import { createNotification } from '@/lib/notifications'
import { emitOrderStatusChanged } from '@/lib/socket'
import { validSePayAuthorization, extractPaymentReference, getSePayConfig, paymentAmountVnd } from '@/lib/sepay'
import { sendMail } from '@/lib/mailer'
import { renderPaymentConfirmedEmail, type OrderEmailContext } from '@/lib/emailTemplates'
import type { Locale } from '@/i18n'
import { signGuestToken } from '@/lib/jwt'
import { getPayOSClient } from '@/lib/payos'

const payosWebhookSchema = z.object({
  code: z.string(),
  desc: z.string(),
  success: z.boolean(),
  data: z.object({
    orderCode: z.coerce.number().int().positive(),
    amount: z.coerce.number().positive(),
    description: z.string(),
    accountNumber: z.string(),
    reference: z.string(),
    transactionDateTime: z.string(),
    currency: z.string(),
    paymentLinkId: z.string(),
    code: z.string(),
    desc: z.string(),
    counterAccountBankId: z.string().nullable().optional(),
    counterAccountBankName: z.string().nullable().optional(),
    counterAccountName: z.string().nullable().optional(),
    counterAccountNumber: z.string().nullable().optional(),
    virtualAccountName: z.string().nullable().optional(),
    virtualAccountNumber: z.string().nullable().optional(),
  }),
  signature: z.string().min(1),
})

const webhookSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  gateway: z.string().optional(),
  transactionDate: z.string().optional(),
  accountNumber: z.string().optional(),
  subAccount: z.string().nullable().optional(),
  code: z.string().nullable().optional(),
  content: z.string().nullable().optional(),
  transferType: z.string().optional(),
  description: z.string().nullable().optional(),
  transferAmount: z.coerce.number().positive().optional(),
  accumulated: z.coerce.number().optional(),
  referenceCode: z.string().nullable().optional(),
}).passthrough()

type WebhookOutcome =
  | 'settled'
  | 'duplicate'
  | 'ignored_not_incoming'
  | 'ignored_no_transaction_id'
  | 'ignored_no_reference'
  | 'ignored_no_order'
  | 'ignored_wrong_account'
  | 'ignored_wrong_payment_method'
  | 'ignored_order_status'
  | 'ignored_invalid_amount'
  | 'amount_mismatch'

function ack(res: Response, outcome: WebhookOutcome, orderCode?: string) {
  res.status(200).json({ success: true, outcome, orderCode: orderCode ?? null })
}

export async function payosWebhook(req: Request, res: Response) {
  const payos = getPayOSClient()
  if (!payos) {
    res.status(503).json({ success: false, error: 'PAYOS_WEBHOOK_DISABLED' })
    return
  }

  const webhook = payosWebhookSchema.parse(req.body)
  let data: Awaited<ReturnType<typeof payos.webhooks.verify>>
  try {
    data = await payos.webhooks.verify(webhook)
  } catch (error) {
    console.warn('[payos] invalid webhook signature:', error)
    res.status(401).json({ success: false, error: 'INVALID_PAYOS_SIGNATURE' })
    return
  }

  const transactionId = `payos:${data.reference}`
  const paymentReference = String(data.orderCode)
  const receivedAmount = Math.round(data.amount)
  const result = await prisma.$transaction(async tx => {
    const duplicate = await tx.order.findFirst({ where: { bankTxId: transactionId } })
    if (duplicate) return { outcome: 'duplicate' as const, order: duplicate }

    const order = await tx.order.findFirst({
      where: { paymentReference, paymentProvider: 'payos' },
      include: { items: { orderBy: { id: 'asc' } } },
    })
    if (!order) return { outcome: 'ignored_no_order' as const, order: null }
    if (order.paymentMethod !== 'bank_qr_image') {
      return { outcome: 'ignored_wrong_payment_method' as const, order }
    }
    if (order.status === 'paid' || order.bankTxId) {
      return { outcome: 'duplicate' as const, order }
    }
    if (order.status !== 'pending_payment') {
      return { outcome: 'ignored_order_status' as const, order }
    }

    const expectedAmount = paymentAmountVnd(Number(order.total), order.currency)
    // Exact match only: under- or over-payment never auto-settles; admin is notified.
    if (receivedAmount !== expectedAmount) {
      return { outcome: 'amount_mismatch' as const, order, expectedAmount }
    }

    const now = new Date()
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: 'pending_payment', bankTxId: null },
      data: { status: 'paid', bankTxId: transactionId, paidAt: now },
    })
    if (updated.count === 0) return { outcome: 'duplicate' as const, order }

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: 'pending_payment',
        toStatus: 'paid',
        changedBy: null,
        source: 'webhook',
        note: `payOS ${data.reference} - ${receivedAmount} VND`,
      },
    })
    return {
      outcome: 'settled' as const,
      order: { ...order, status: 'paid' as const, bankTxId: transactionId, paidAt: now },
    }
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

  if (!result.order) {
    await createNotification({
      type: 'system',
      metadata: {
        reason: `payos_${result.outcome}`,
        transactionId,
        paymentReference,
        amount: receivedAmount,
      },
    }).catch(error => console.warn('[payos] unmatched notification failed:', error))
    res.status(200).json({ success: true })
    return
  }

  if (result.outcome === 'amount_mismatch') {
    await createNotification({
      type: 'system',
      entityType: 'order',
      entityId: result.order.id,
      actionUrl: `/admin/orders/${result.order.code}`,
      metadata: {
        code: result.order.code,
        reason: 'payos_amount_mismatch',
        expectedAmount: result.expectedAmount,
        receivedAmount,
        transactionId,
      },
    })
  }

  if (result.outcome === 'settled') {
    try {
      emitOrderStatusChanged({
        code: result.order.code,
        from: 'pending_payment',
        to: 'paid',
        at: result.order.paidAt!.toISOString(),
      })
    } catch (error) {
      console.warn('[payos] socket emit failed:', error)
    }
    await createNotification({
      type: 'payment_received',
      entityType: 'order',
      entityId: result.order.id,
      actionUrl: `/admin/orders/${result.order.code}`,
      metadata: {
        code: result.order.code,
        provider: 'payos',
        transactionId,
        receivedAmount,
        currency: data.currency,
      },
    })
    sendPaymentEmail(result.order)
  }

  res.status(200).json({ success: true })
}

export async function sepayWebhook(req: Request, res: Response) {
  if (env.BANK_PAYMENT_PROVIDER !== 'sepay') {
    res.status(503).json({ success: false, error: 'SEPAY_WEBHOOK_DISABLED' })
    return
  }
  if (!env.SEPAY_WEBHOOK_API_KEY) {
    res.status(503).json({ success: false, error: 'SEPAY_WEBHOOK_DISABLED' })
    return
  }
  if (!validSePayAuthorization(req.header('authorization'))) {
    res.status(401).json({ success: false, error: 'INVALID_SEPAY_API_KEY' })
    return
  }

  const body = webhookSchema.parse(req.body)
  if (body.transferType && body.transferType.toLowerCase() !== 'in') {
    ack(res, 'ignored_not_incoming')
    return
  }

  const transactionId = body.id != null ? String(body.id) : body.referenceCode?.trim()
  if (!transactionId) {
    ack(res, 'ignored_no_transaction_id')
    return
  }

  const store = await prisma.storeSettings.findUnique({ where: { id: 1 } })
  const sepay = store ? getSePayConfig({
    bankAccountNo: store.bankAccountNo,
    bankAccountName: store.bankAccountName,
    bankName: store.bankName,
    storeName: store.name,
  }) : null
  const configuredAccount = sepay?.accountNumber ?? ''
  const incomingAccount = body.accountNumber?.replace(/\s+/g, '')
  if (configuredAccount && incomingAccount && configuredAccount !== incomingAccount) {
    ack(res, 'ignored_wrong_account')
    return
  }

  const paymentReference = extractPaymentReference(body.code, body.content, body.description)
  if (!paymentReference) {
    await notifyUnmatched('ignored_no_reference', body, transactionId)
    ack(res, 'ignored_no_reference')
    return
  }

  const receivedAmount = Math.round(body.transferAmount ?? 0)
  if (receivedAmount <= 0) {
    ack(res, 'ignored_invalid_amount')
    return
  }
  const result = await prisma.$transaction(async tx => {
    const duplicate = await tx.order.findFirst({ where: { bankTxId: transactionId } })
    if (duplicate) return { outcome: 'duplicate' as const, order: duplicate }

    const order = await tx.order.findFirst({
      where: { paymentReference },
      include: { items: { orderBy: { id: 'asc' } } },
    })
    if (!order) return { outcome: 'ignored_no_order' as const, order: null }
    if (order.paymentMethod !== 'bank_qr_image') {
      return { outcome: 'ignored_wrong_payment_method' as const, order }
    }
    if (order.status === 'paid' || order.bankTxId) {
      return { outcome: 'duplicate' as const, order }
    }
    if (order.status !== 'pending_payment') {
      return { outcome: 'ignored_order_status' as const, order }
    }

    const expectedAmount = paymentAmountVnd(Number(order.total), order.currency)
    // Exact match only: under- or over-payment never auto-settles; admin is notified.
    if (receivedAmount !== expectedAmount) {
      return { outcome: 'amount_mismatch' as const, order, expectedAmount }
    }

    const now = new Date()
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: 'pending_payment', bankTxId: null },
      data: { status: 'paid', bankTxId: transactionId, paidAt: now },
    })
    if (updated.count === 0) return { outcome: 'duplicate' as const, order }

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: 'pending_payment',
        toStatus: 'paid',
        changedBy: null,
        source: 'webhook',
        note: `SePay ${transactionId} - ${receivedAmount} VND`,
      },
    })

    return {
      outcome: 'settled' as const,
      order: { ...order, status: 'paid' as const, bankTxId: transactionId, paidAt: now },
    }
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

  if (!result.order) {
    await notifyUnmatched(result.outcome, body, transactionId, paymentReference)
    ack(res, result.outcome)
    return
  }

  if (result.outcome === 'amount_mismatch') {
    await createNotification({
      type: 'system',
      entityType: 'order',
      entityId: result.order.id,
      actionUrl: `/admin/orders/${result.order.code}`,
      metadata: {
        code: result.order.code,
        reason: 'sepay_amount_mismatch',
        expectedAmount: result.expectedAmount,
        receivedAmount,
        transactionId,
      },
    })
  }

  if (result.outcome === 'settled') {
    try {
      emitOrderStatusChanged({
        code: result.order.code,
        from: 'pending_payment',
        to: 'paid',
        at: result.order.paidAt!.toISOString(),
      })
    } catch (error) {
      console.warn('[sepay] socket emit failed:', error)
    }

    await createNotification({
      type: 'payment_received',
      entityType: 'order',
      entityId: result.order.id,
      actionUrl: `/admin/orders/${result.order.code}`,
      metadata: {
        code: result.order.code,
        provider: 'sepay',
        transactionId,
        receivedAmount,
        currency: 'VND',
      },
    })

    sendPaymentEmail(result.order)
  }

  ack(res, result.outcome, result.order.code)
}

async function notifyUnmatched(
  outcome: WebhookOutcome,
  body: z.infer<typeof webhookSchema>,
  transactionId: string,
  paymentReference?: string,
) {
  try {
    await createNotification({
      type: 'system',
      metadata: {
        reason: `sepay_${outcome}`,
        transactionId,
        paymentReference: paymentReference ?? null,
        amount: body.transferAmount ?? null,
        content: body.content ?? body.description ?? null,
      },
    })
  } catch (error) {
    console.warn('[sepay] unmatched notification failed:', error)
  }
}

function sendPaymentEmail(order: {
  id: bigint
  code: string
  userId: bigint | null
  contactName: string
  contactEmail: string
  fulfillment: string
  addressSnapshot: Prisma.JsonValue
  subtotal: Prisma.Decimal
  deliveryFee: Prisma.Decimal
  total: Prisma.Decimal
  currency: string
  paymentMethod: string
  locale: string
  items: Array<{ dishName: string; quantity: number; lineTotal: Prisma.Decimal }>
}) {
  const snapshot = (order.addressSnapshot ?? {}) as { line?: unknown }
  let trackingUrl = `${env.PUBLIC_APP_URL.replace(/\/$/, '')}/orders/${encodeURIComponent(order.code)}`
  if (order.userId == null) {
    const guestToken = signGuestToken(
      { orderCode: order.code, email: order.contactEmail, type: 'guest_order' },
      '30d',
    )
    trackingUrl += `?token=${encodeURIComponent(guestToken)}`
  }

  const context: OrderEmailContext = {
    code: order.code,
    name: order.contactName,
    fulfillment: order.fulfillment === 'pickup' ? 'pickup' : 'delivery',
    pickupAddress: order.fulfillment === 'pickup' && typeof snapshot.line === 'string' ? snapshot.line : null,
    subtotal: Number(order.subtotal),
    deliveryFee: Number(order.deliveryFee),
    total: Number(order.total),
    currency: order.currency,
    paymentMethod: 'bank_qr_image',
    items: order.items.map(item => ({
      name: item.dishName,
      quantity: item.quantity,
      lineTotal: Number(item.lineTotal),
    })),
    trackingUrl,
  }
  void sendMail({ to: order.contactEmail, ...renderPaymentConfirmedEmail(order.locale as Locale, context) })
    .catch(error => console.error('[sepay] payment email failed:', error))
}
