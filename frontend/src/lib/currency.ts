export function currencyLocale(locale: string): string {
  if (locale === 'de') return 'de-DE'
  if (locale === 'en') return 'en-US'
  return 'vi-VN'
}

export function formatCurrency(amount: number, currency: string, locale = 'vi'): string {
  const code = currency.trim().toUpperCase() || 'VND'
  const zeroDecimal = code === 'VND' || code === 'JPY' || code === 'KRW'
  const value = new Intl.NumberFormat(code === 'VND' ? 'vi-VN' : currencyLocale(locale), {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: zeroDecimal ? 0 : 2,
  }).format(Number.isFinite(amount) ? amount : 0)

  // Keep the amount first everywhere; VND uses its readable code instead of the stylized ₫ glyph.
  const suffix: Record<string, string> = {
    VND: ' VND',
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    KRW: '₩',
  }
  return `${value}${suffix[code] ?? ` ${code}`}`
}

