import type { Locale } from '@/i18n/dictionary'

export const STORE_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
export type StoreDay = (typeof STORE_DAYS)[number]
export type StoreOpenHours = Partial<Record<StoreDay, [string, string] | null>>

const DAY_LABELS: Record<Locale, Record<StoreDay, string>> = {
  vi: { mon: 'Thứ Hai', tue: 'Thứ Ba', wed: 'Thứ Tư', thu: 'Thứ Năm', fri: 'Thứ Sáu', sat: 'Thứ Bảy', sun: 'Chủ Nhật' },
  de: { mon: 'Montag', tue: 'Dienstag', wed: 'Mittwoch', thu: 'Donnerstag', fri: 'Freitag', sat: 'Samstag', sun: 'Sonntag' },
  en: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  ru: { mon: 'Понедельник', tue: 'Вторник', wed: 'Среда', thu: 'Четверг', fri: 'Пятница', sat: 'Суббота', sun: 'Воскресенье' },
  zh: { mon: '星期一', tue: '星期二', wed: '星期三', thu: '星期四', fri: '星期五', sat: '星期六', sun: '星期日' },
  ja: { mon: '月曜日', tue: '火曜日', wed: '水曜日', thu: '木曜日', fri: '金曜日', sat: '土曜日', sun: '日曜日' },
}

const CLOSED_LABELS: Record<Locale, string> = {
  vi: 'Đóng cửa', de: 'Geschlossen', en: 'Closed', ru: 'Закрыто', zh: '休息', ja: '定休日',
}

export function formatStoreHours(openHours: unknown, locale: Locale): string[] {
  if (!openHours || typeof openHours !== 'object') return []
  const hours = openHours as StoreOpenHours
  const groups: Array<{ start: StoreDay; end: StoreDay; value: [string, string] | null }> = []

  for (const day of STORE_DAYS) {
    const value = hours[day] ?? null
    const key = value ? `${value[0]}-${value[1]}` : 'closed'
    const previous = groups.at(-1)
    const previousKey = previous?.value ? `${previous.value[0]}-${previous.value[1]}` : 'closed'
    if (previous && key === previousKey) previous.end = day
    else groups.push({ start: day, end: day, value })
  }

  return groups.map(group => {
    const start = DAY_LABELS[locale][group.start]
    const end = DAY_LABELS[locale][group.end]
    const days = group.start === group.end ? start : `${start}–${end}`
    return `${days}: ${group.value ? `${group.value[0]}–${group.value[1]}` : CLOSED_LABELS[locale]}`
  })
}
