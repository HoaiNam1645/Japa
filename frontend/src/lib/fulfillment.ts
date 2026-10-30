import type { TKey } from '@/i18n/dictionary'
import type { Fulfillment } from './storeApi'

export type { Fulfillment }

/**
 * Đơn pickup dùng chung state machine với giao hàng, chỉ đổi nhãn:
 *   delivering → "Abholbereit" (món xong, chờ khách tới lấy)
 *   completed  → "Abgeholt"
 */
export function statusLabelKey(status: string, fulfillment?: string | null): TKey {
  if (fulfillment === 'pickup') {
    if (status === 'delivering') return 'admin.status.pickup_ready'
    if (status === 'completed')  return 'admin.status.picked_up'
  }
  return `admin.status.${status}` as TKey
}

/** Nhãn nút chuyển trạng thái (dropdown admin) theo hình thức nhận hàng. */
export function transitionLabelKey(to: string, fulfillment?: string | null): TKey {
  if (fulfillment === 'pickup') {
    if (to === 'delivering') return 'admin.orders.tr.to_pickup_ready'
    if (to === 'completed')  return 'admin.orders.tr.to_picked_up'
  }
  return `admin.orders.tr.to_${to}` as TKey
}

/** Google Maps link tới quán (cho khách pickup). */
export function storeMapsUrl(store: { lat: number | null; lng: number | null; address: string | null }): string | null {
  if (store.lat != null && store.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${store.lat},${store.lng}`
  }
  if (store.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`
  }
  return null
}
