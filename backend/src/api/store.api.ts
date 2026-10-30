import type { Request, Response } from 'express'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { NotFound } from '@/lib/errors'
import { computeStoreStatus } from '@/lib/storeStatus'
import { getSePayConfig } from '@/lib/sepay'
import { env } from '@/config/env'
import { getPayOSClient } from '@/lib/payos'

function num(v: Prisma.Decimal | null | undefined): number | null {
  if (v == null) return null
  return Number(v)
}

export async function info(_req: Request, res: Response) {
  const s = await prisma.storeSettings.findUnique({ where: { id: 1 } })
  if (!s) throw NotFound('common.not_found')

  const status = computeStoreStatus(s.isOpen, s.openHoursJson)
  const sepay = getSePayConfig({
    bankAccountNo: s.bankAccountNo,
    bankAccountName: s.bankAccountName,
    bankName: s.bankName,
    storeName: s.name,
  })
  const payosEnabled = Boolean(getPayOSClient())
  const bankProvider = payosEnabled ? 'payos' : env.BANK_PAYMENT_PROVIDER === 'sepay' && sepay ? 'sepay' : null

  res.json({
    name:    s.name,
    hotline: s.hotline,
    email:   s.email,
    address: s.address,
    lat:     num(s.lat),
    lng:     num(s.lng),
    openHours:       s.openHoursJson,
    isOpen:          s.isOpen,
    closedMessage:   s.closedMessage,
    // Trạng thái nhận đơn hiệu lực (isOpen + giờ mở cửa). FE cũng tự tính lại
    // theo thời gian thực để không bị stale do cache.
    acceptingOrders: status.acceptingOrders,
    closedReason:    status.closedReason,
    // Hình thức nhận hàng đang mở — checkout chỉ hiện option được bật
    fulfillment: {
      delivery: s.deliveryEnabled,
      pickup:   s.pickupEnabled,
    },
    delivery: {
      radiusKm:             num(s.deliveryRadiusKm),
      baseFee:              num(s.deliveryBaseFee),
      perKm:                num(s.deliveryPerKm),
      freeShipThreshold:    num(s.freeShipThreshold),
      freeDeliveryRadiusKm: num(s.freeDeliveryRadiusKm),
      feeMode:              s.deliveryFeeMode === 'flat' ? 'flat' : 'per_km',
      flatFee:              num(s.deliveryFlatFee),
      kitchenPrepMinutes:   s.kitchenPrepMinutes,
    },
    payment: {
      methods: [
        'cash_on_delivery',
        s.paypalEmail || s.paypalMeLink ? 'paypal'        : null,
        bankProvider ? 'bank_qr_image' : null,
      ].filter(Boolean),
      paypalMeLink:    s.paypalMeLink,
      provider:        bankProvider,
      bankQrImageUrl:  null,
      bankAccountName: bankProvider === 'sepay' ? sepay?.accountName ?? null : null,
      bankAccountNo:   bankProvider === 'sepay' ? sepay?.accountNumber ?? null : null,
      bankName:        bankProvider === 'sepay' ? sepay?.bankName ?? null : null,
    },
    currency: s.defaultCurrency,
  })
}
