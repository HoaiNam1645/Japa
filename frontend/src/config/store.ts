/**
 * Store identity constants — fallback duy nhất khi `useStoreSettings()` chưa load
 * xong, hoặc cho server components / metadata không thể dùng hook.
 *
 * Single source of truth — đừng hardcode lại địa chỉ / SĐT / tên ở chỗ khác.
 * Client components nên ưu tiên data từ `useStoreSettings()` và chỉ rơi về đây
 * khi `store == null` (loading/error).
 */

export const STORE_FALLBACK = {
  name:    'JAPA Restaurant',
  city:    'Da Nang',
  country: 'Vietnam',
  url:     'https://japa.vn',

  // Địa chỉ — chia thành phần riêng để dùng cho JSON-LD; render thì join lại.
  address: {
    street:     '187 Duong 30/4, Hoa Cuong',
    postalCode: '',
    locality:   'Da Nang',
    country:    'VN',
    /** Single-line dùng cho map URL / footer 1-dòng. */
    fullLine:   '187 Duong 30/4, Hoa Cuong, TP. Da Nang',
  },

  /** JSON-LD opening hours — Mo 12:30–22:30, Di–So 11:30–22:30 (08/2026). */
  openingHours: [
    { days: ['Monday'], opens: '12:30', close: '22:30' },
    {
      days:  ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '11:30',
      close: '22:30',
    },
  ],

  cuisines:   ['Japanese', 'Asian'] as const,
  priceRange: '$$',

  /** SĐT hiển thị — fallback khi store.hotline chưa load (nguồn động: DB). */
  phone: '035 775 2290',
} as const

/** Mạng xã hội chính thức — brand constants (không có trong DB). */
export const SOCIAL_LINKS = {
  instagram: 'https://www.facebook.com/japarestaurantdanang',
  facebook:  'https://www.facebook.com/japarestaurantdanang',
} as const

/** tel: link từ số hiển thị (bỏ khoảng trắng/ký tự thừa, giữ +). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`
}

/** Helper: tạo Google Maps link cho địa chỉ shop hiện tại (hoặc fallback). */
export function mapsUrl(addressLine: string): string {
  return `https://maps.google.com/?q=${encodeURIComponent(addressLine)}`
}
