import { timingSafeEqual } from 'node:crypto'
import { env } from '@/config/env'

const PAYMENT_REFERENCE_PATTERN = /JAPA\d{9}/i

export interface SePayBankFallback {
  bankAccountNo: string | null
  bankAccountName: string | null
  bankName: string | null
  storeName: string
}

export interface SePayConfig {
  bankCode: string
  accountNumber: string
  accountName: string
  bankName: string
  storeName: string
}

export function getSePayConfig(fallback: SePayBankFallback): SePayConfig | null {
  const bankCode = (env.SEPAY_BANK_CODE || fallback.bankName || '').trim()
  const accountNumber = (env.SEPAY_ACCOUNT_NUMBER || fallback.bankAccountNo || '').replace(/\s+/g, '')
  const accountName = (env.SEPAY_ACCOUNT_NAME || fallback.bankAccountName || '').trim()
  const bankName = (env.SEPAY_BANK_NAME || fallback.bankName || bankCode).trim()

  // VietQR account numbers are domestic numeric accounts; reject legacy IBAN data.
  if (!env.SEPAY_WEBHOOK_API_KEY || !bankCode || !/^\d{6,20}$/.test(accountNumber) || !accountName) return null
  return { bankCode, accountNumber, accountName, bankName, storeName: fallback.storeName }
}

export function makePaymentReference(orderCode: string): string {
  const digits = orderCode.replace(/\D/g, '')
  if (digits.length !== 9) throw new Error(`Invalid order code for SePay: ${orderCode}`)
  return `JAPA${digits}`
}

export function extractPaymentReference(...parts: Array<string | null | undefined>): string | null {
  const joined = parts.filter(Boolean).join(' ').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return joined.match(PAYMENT_REFERENCE_PATTERN)?.[0] ?? null
}

export function paymentAmountVnd(amount: number, currency: string): number {
  const code = currency.toUpperCase()
  if (code === 'VND') return Math.round(amount)
  if (code === 'EUR') return Math.round(amount * env.SEPAY_VND_PER_EUR)
  throw new Error(`Unsupported SePay source currency: ${currency}`)
}

export function buildSePayQrUrl(config: SePayConfig, amountVnd: number, reference: string): string {
  const query = new URLSearchParams({
    acc: config.accountNumber,
    bank: config.bankCode,
    amount: String(amountVnd),
    des: reference,
    template: 'compact',
    showinfo: 'true',
    fullacc: 'true',
    holder: config.accountName,
    store: config.storeName,
  })
  return `https://vietqr.app/img?${query.toString()}`
}

export function validSePayAuthorization(authorization: string | undefined): boolean {
  const expected = env.SEPAY_WEBHOOK_API_KEY
  if (!expected) return false
  const provided = (authorization ?? '').replace(/^(Apikey|Bearer)\s+/i, '').trim()
  const expectedBuffer = Buffer.from(expected)
  const providedBuffer = Buffer.from(provided)
  return expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer)
}
