// Đồng bộ với src/i18n/dictionary.ts ở frontend
export const LOCALES = ['vi', 'de', 'en', 'ru', 'zh', 'ja'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'vi'

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v)
}
