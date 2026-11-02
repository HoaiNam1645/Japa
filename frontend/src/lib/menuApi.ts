'use client'

import { useEffect, useState } from 'react'
import { api } from './api'
import type { MenuCategory, MenuItem } from '@/types'
import { useI18n } from '@/i18n/I18nContext'
import type { Locale } from '@/i18n/dictionary'
import { localizeCategory, localizeDish, localizeOptionValue } from '@/i18n/menuTranslations'

/** Shape của response từ backend GET /api/menu */
interface ApiVariant {
  valueId: string
  label: string
  labelEn: string | null
  price: number   // full price (base + delta)
}

interface ApiDish {
  id: string
  slug: string
  nameVi: string
  nameEn: string | null
  descriptionVi: string | null
  descriptionEn: string | null
  price: number
  currency: string
  imageUrl: string | null
  isFeatured: boolean
  spicyLevel: number
  prepTimeMin: number | null
  optionId: string | null
  variants: ApiVariant[] | null
}

interface ApiCategory {
  id: string
  slug: string
  nameVi: string
  nameEn: string | null
  description: string | null
  imageUrl: string | null
  displayOrder: number
  dishes: ApiDish[]
}

interface ApiMenuResponse {
  categories: ApiCategory[]
}

/** Đổi 1 ApiCategory thành MenuCategory (legacy shape mà components hiện đang dùng) */
function toMenuCategory(c: ApiCategory, _index: number, locale: Locale): MenuCategory {
  const fallbackName = locale === 'vi' ? c.nameVi : c.nameEn ?? c.nameVi
  return {
    id:   c.slug,     // legacy: id = slug
    name: localizeCategory(c.slug, locale, fallbackName),
    icon: c.slug,     // icon string — frontend không dùng nhiều, để slug
    items: c.dishes.map((d, i) => toMenuItem(d, i + 1, locale)),
  }
}

function toMenuItem(d: ApiDish, index: number, locale: Locale): MenuItem {
  const hasVariants = !!(d.variants && d.variants.length > 0)
  const fallbackName = locale === 'vi' ? d.nameVi : d.nameEn ?? d.nameVi
  const fallbackDescription = locale === 'vi'
    ? d.descriptionVi
    : d.descriptionEn ?? d.descriptionVi
  return {
    id:          d.slug,
    number:      String(index),     // DB không có "number" — dùng display order
    name:        localizeDish(d.slug, locale, fallbackName),
    description: fallbackDescription
      ? localizeDish(d.slug, locale, fallbackDescription, 'description')
      : undefined,
    price:       hasVariants ? undefined : d.price,
    variants:    hasVariants
      ? d.variants!.map(v => ({
          label: localizeOptionValue(v.valueId, locale, locale === 'vi' ? v.label : v.labelEn ?? v.label),
          price: v.price,
          valueId: v.valueId,
        }))
      : undefined,
    image:       d.imageUrl ?? undefined,
    isPopular:   d.isFeatured,
    dishId:      d.id,
    optionId:    d.optionId ?? undefined,
    // isVegan / isVegetarian chưa có trong DB schema → admin thêm sau qua tag/option
  }
}

/** Bỏ danh mục trống và giữ đúng thứ tự của menu do quản trị viên thiết lập. */
function arrangeCategories(cats: MenuCategory[]): MenuCategory[] {
  return cats.filter(c => c.items.length > 0)
}

/** Fetch + adapt menu từ backend API */
export async function fetchMenu(locale: Locale = 'de'): Promise<MenuCategory[]> {
  const res = await api<ApiMenuResponse>('/menu', { locale })
  return arrangeCategories(res.categories.map((category, index) => toMenuCategory(category, index, locale)))
}

// Cache riêng theo locale để đổi ngôn ngữ không tái sử dụng menu của locale trước.
const cache = new Map<Locale, MenuCategory[]>()
const inflight = new Map<Locale, Promise<MenuCategory[]>>()

/**
 * Hook trả MenuCategory[] từ API JAPA. Không dùng menu fallback cũ của SaigonWok
 * vì dữ liệu đó có món và đơn vị tiền tệ không thuộc nhà hàng hiện tại.
 */
export function useMenuCategories(): MenuCategory[] {
  const { locale } = useI18n()
  const [data, setData] = useState<MenuCategory[]>(() => cache.get(locale) ?? [])

  useEffect(() => {
    let active = true
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    const cached = cache.get(locale)
    if (cached) {
      setData(cached)
      return () => { active = false }
    }

    setData([])

    const load = () => {
      let request = inflight.get(locale)
      if (!request) {
        request = fetchMenu(locale)
          .then(menu => {
            cache.set(locale, menu)
            return menu
          })
          .finally(() => {
            inflight.delete(locale)
          })
        inflight.set(locale, request)
      }

      request
        .then(menu => {
          if (active) setData(menu)
        })
        .catch(err => {
          console.warn('[menu] API fetch failed, retrying:', err)
          if (active) retryTimer = setTimeout(load, 2500)
        })
    }

    load()
    return () => {
      active = false
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [locale])

  return data
}

/** Helper để clear cache (vd sau khi admin sửa menu — gọi từ admin UI sau) */
export function invalidateMenuCache(): void {
  cache.clear()
  inflight.clear()
}
