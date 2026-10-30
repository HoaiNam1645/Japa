import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = '/Users/mac/BanHang/clone-language-work-20261010'
const cacheFile = path.join(root, 'menu-translation-cache.json')
const targets = [
  { locale: 'en', apiLocale: 'en' },
  { locale: 'ru', apiLocale: 'ru' },
  { locale: 'zh', apiLocale: 'zh-CN' },
  { locale: 'ja', apiLocale: 'ja' },
]

function query(sql) {
  const command = `mysql --default-character-set=utf8mb4 -N -B saigon_wok_clone -e ${JSON.stringify(sql)}`
  const output = execFileSync('ssh', ['-o', 'BatchMode=yes', 'root@134.209.105.52', command], { encoding: 'utf8' })
  return output.trim() ? output.trim().split('\n').map(line => JSON.parse(line)) : []
}

const categories = query("SELECT JSON_OBJECT('id',id,'slug',slug,'name',name_vi,'description',description_vi) FROM categories WHERE is_active=1 ORDER BY id")
const dishes = query("SELECT JSON_OBJECT('id',id,'slug',slug,'name',name_vi,'description',description_vi) FROM dishes WHERE is_available=1 ORDER BY id")
const options = query("SELECT JSON_OBJECT('id',id,'name',name_vi) FROM dish_options ORDER BY id")
const optionValues = query("SELECT JSON_OBJECT('id',id,'name',label_vi) FROM dish_option_values WHERE is_active=1 ORDER BY id")

function protect(text) {
  const values = []
  const protectedText = text.replace(/Sai Gon Wok|https?:\/\/\S+|\b[A-Z0-9]{2,}-[A-Z0-9-]+\b/g, value => {
    const token = `ZXQMENU${values.length}QXZ`
    values.push(value)
    return token
  })
  return { protectedText, values }
}

function restore(text, values) {
  let result = text
  values.forEach((value, index) => { result = result.replaceAll(`ZXQMENU${index}QXZ`, value) })
  return result
}

async function translateBatch(texts, target) {
  const separator = '[[[SGWMENUSEP7C4D]]]'
  const protectedItems = texts.map(protect)
  const url = new URL('https://translate.googleapis.com/translate_a/single')
  const queryText = protectedItems.map(item => item.protectedText).join(`\n${separator}\n`)
  for (const [key, value] of Object.entries({ client: 'gtx', sl: 'de', tl: target, dt: 't', q: queryText })) url.searchParams.set(key, value)

  let lastError
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = await response.json()
      const translated = payload[0].map(part => part[0]).join('')
      const parts = translated.split(separator).map(value => value.trim())
      if (parts.length !== texts.length) throw new Error(`separator mismatch ${parts.length}/${texts.length}`)
      return parts.map((value, index) => restore(value, protectedItems[index].values))
    } catch (error) {
      lastError = error
      await new Promise(resolve => setTimeout(resolve, attempt * 700))
    }
  }
  throw lastError
}

function batches(items) {
  const result = []
  let current = []
  let length = 0
  for (const item of items) {
    if (current.length && (current.length >= 20 || length + item.length > 2600)) {
      result.push(current); current = []; length = 0
    }
    current.push(item); length += item.length
  }
  if (current.length) result.push(current)
  return result
}

let cache = {}
try { cache = JSON.parse(await fs.readFile(cacheFile, 'utf8')) } catch {}
const allTexts = [...new Set([
  ...categories.flatMap(item => [item.name, item.description].filter(Boolean)),
  ...dishes.flatMap(item => [item.name, item.description].filter(Boolean)),
  ...options.map(item => item.name),
  ...optionValues.map(item => item.name),
])]

for (const target of targets) {
  cache[target.locale] ??= {}
  const missing = allTexts.filter(text => cache[target.locale][text] === undefined)
  const groups = batches(missing)
  for (let index = 0; index < groups.length; index += 1) {
    const translated = await translateBatch(groups[index], target.apiLocale)
    groups[index].forEach((text, itemIndex) => { cache[target.locale][text] = translated[itemIndex] })
    await fs.writeFile(cacheFile, JSON.stringify(cache, null, 2))
    process.stdout.write(`${target.locale} ${index + 1}/${groups.length}\r`)
  }
  process.stdout.write('\n')
}

function localized(text) {
  return Object.fromEntries(targets.map(target => [target.locale, cache[target.locale][text]]))
}

function records(items, includeDescription = false) {
  return Object.fromEntries(items.map(item => [String(item.slug ?? item.id), {
    name: localized(item.name),
    ...(includeDescription && item.description ? { description: localized(item.description) } : {}),
  }]))
}

const data = {
  categories: records(categories, true),
  dishes: records(dishes, true),
  options: records(options),
  optionValues: records(optionValues),
}

// Keep Vietnamese dish names as culinary proper names instead of unreliable transliterations.
const vietnameseNames = {
  'legacy-34-chuoi-chien': 'Chuối Chiên',
  'nem-chay': 'Nem Chay',
  'ha-cao': 'Há Cảo',
  'pho': 'Phở',
  'pho-xao': 'Phở Xào',
  'bun-nem-chay': 'Bún Nem Chay',
  'bun-tofu': 'Bún Tofu',
  'bo-kho-chay': 'Bò Kho Chay',
  'ga-xao-sa-ot': 'Gà Xào Sả Ớt',
  'tom-rang-bo-toi': 'Tôm Rang Bơ Tỏi',
  'rau-xao-thap-cam': 'Rau Xào Thập Cẩm',
  'bun-rieu': 'Bún Riêu',
  'bun-bo-hue': 'Bún Bò Huế',
}
for (const [slug, name] of Object.entries(vietnameseNames)) {
  const entry = data.dishes[slug]
  if (entry) entry.name = Object.fromEntries(targets.map(target => [target.locale, name]))
}

const shared = `import type { Locale } from './dictionary'\n\ntype Localized = Partial<Record<Locale, string>>\ntype Entry = { name: Localized; description?: Localized }\n\nconst data: {\n  categories: Record<string, Entry>\n  dishes: Record<string, Entry>\n  options: Record<string, Entry>\n  optionValues: Record<string, Entry>\n} = ${JSON.stringify(data, null, 2)}\n\nfunction value(entry: Entry | undefined, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {\n  if (locale === 'de') return fallback\n  return entry?.[field]?.[locale] ?? fallback\n}\n\nexport function localizeCategory(slug: string, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {\n  return value(data.categories[slug], locale, fallback, field)\n}\n\nexport function localizeDish(slug: string, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {\n  return value(data.dishes[slug], locale, fallback, field)\n}\n\nexport function localizeOption(id: string, locale: Locale, fallback: string): string {\n  return value(data.options[id], locale, fallback)\n}\n\nexport function localizeOptionValue(id: string, locale: Locale, fallback: string): string {\n  return value(data.optionValues[id], locale, fallback)\n}\n`

await fs.writeFile(path.join(root, 'frontend/src/i18n/menuTranslations.ts'), shared)
await fs.writeFile(
  path.join(root, 'backend/src/i18n/menuTranslations.ts'),
  shared.replace("import type { Locale } from './dictionary'", "import type { Locale } from './locales'"),
)
