import { PayOS } from '@payos/node'
import type { Prisma } from '@prisma/client'
import { env } from '@/config/env'
import { prisma } from '@/lib/prisma'
import { paymentAmountVnd } from '@/lib/sepay'

interface QrRenderer {
  toDataURL(text: string, options?: Record<string, unknown>): Promise<string>
}

export interface PayOSPaymentMeta {
  provider: 'payos'
  paymentLinkId: string
  checkoutUrl: string
  qrCode: string
  bin: string
  accountNumber: string
  accountName: string
  amount: number
  description: string
  currency: string
  status: string
}

export interface PayOSPaymentInstructions extends PayOSPaymentMeta {
  method: 'bank_qr_image'
  qrImageUrl: string
  bankQrImageUrl: string
  bankAccountNo: string
  bankName: string
  reference: string
  originalAmount: number
  originalCurrency: string
}

let client: PayOS | null = null

function qrRenderer(): QrRenderer {
  // qrcode does not ship TypeScript declarations in this project.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('qrcode') as QrRenderer
}

export function getPayOSClient(): PayOS | null {
  if (env.BANK_PAYMENT_PROVIDER !== 'payos') return null
  if (!env.PAYOS_CLIENT_ID || !env.PAYOS_API_KEY || !env.PAYOS_CHECKSUM_KEY) return null
  if (!client) {
    client = new PayOS({
      clientId: env.PAYOS_CLIENT_ID,
      apiKey: env.PAYOS_API_KEY,
      checksumKey: env.PAYOS_CHECKSUM_KEY,
      timeout: 20_000,
      maxRetries: 2,
      logLevel: env.NODE_ENV === 'production' ? 'warn' : 'error',
    })
  }
  return client
}

export function payOSOrderCode(orderCode: string): number {
  const digits = orderCode.replace(/\D/g, '')
  if (digits.length !== 9) throw new Error(`Invalid order code for payOS: ${orderCode}`)
  return Number(digits)
}

export function payOSPaymentReference(orderCode: string): string {
  return String(payOSOrderCode(orderCode))
}

function payOSDescription(orderCode: string): string {
  const digits = orderCode.replace(/\D/g, '')
  return `JAPA${digits.slice(-5)}`
}

function bankNameFromBin(bin: string): string {
  const names: Record<string, string> = {
    '970407': 'Techcombank',
    '970422': 'MBBank',
    '970436': 'Vietcombank',
  }
  return names[bin] ?? bin
}

function parseMeta(value: Prisma.JsonValue | null | undefined): PayOSPaymentMeta | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const meta = value as Record<string, unknown>
  if (
    meta.provider !== 'payos' ||
    typeof meta.paymentLinkId !== 'string' ||
    typeof meta.checkoutUrl !== 'string' ||
    typeof meta.qrCode !== 'string' ||
    typeof meta.accountNumber !== 'string'
  ) return null
  return meta as unknown as PayOSPaymentMeta
}

export async function ensurePayOSPayment(order: {
  id: bigint
  code: string
  total: Prisma.Decimal | number
  currency: string
  contactName: string
  contactEmail: string
  contactPhone: string
  paymentProvider: string | null
  paymentMeta: Prisma.JsonValue | null
}): Promise<PayOSPaymentInstructions | null> {
  const payos = getPayOSClient()
  if (!payos) return null

  let meta = parseMeta(order.paymentMeta)
  if (!meta) {
    const amount = paymentAmountVnd(Number(order.total), order.currency)
    const baseUrl = env.PUBLIC_APP_URL.replace(/\/$/, '')
    const returnUrl = `${baseUrl}/orders/${encodeURIComponent(order.code)}?payment=success`
    const cancelUrl = `${baseUrl}/orders/${encodeURIComponent(order.code)}?payment=cancelled`
    const created = await payos.paymentRequests.create({
      orderCode: payOSOrderCode(order.code),
      amount,
      description: payOSDescription(order.code),
      returnUrl,
      cancelUrl,
      buyerName: order.contactName,
      buyerEmail: order.contactEmail,
      buyerPhone: order.contactPhone,
      expiredAt: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    })
    meta = {
      provider: 'payos',
      paymentLinkId: created.paymentLinkId,
      checkoutUrl: created.checkoutUrl,
      qrCode: created.qrCode,
      bin: created.bin,
      accountNumber: created.accountNumber,
      accountName: created.accountName,
      amount: created.amount,
      description: created.description,
      currency: created.currency,
      status: created.status,
    }
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentProvider: 'payos',
        paymentReference: String(created.orderCode),
        paymentMeta: meta as unknown as Prisma.InputJsonValue,
      },
    })
  }

  const qrImageUrl = await qrRenderer().toDataURL(meta.qrCode, {
    width: 720,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#170b07', light: '#ffffff' },
  })
  return {
    ...meta,
    method: 'bank_qr_image',
    qrImageUrl,
    bankQrImageUrl: qrImageUrl,
    bankAccountNo: meta.accountNumber,
    bankName: bankNameFromBin(meta.bin),
    reference: meta.description,
    originalAmount: Number(order.total),
    originalCurrency: order.currency,
  }
}
