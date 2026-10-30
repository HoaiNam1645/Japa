import fs from 'node:fs/promises'
import Module from 'node:module'
import path from 'node:path'
import ts from '/Users/mac/BanHang/next-tailwind-basic/node_modules/typescript/lib/typescript.js'

const root = '/Users/mac/BanHang/clone-language-work-20261010'
const cacheFile = path.join(root, 'translation-cache.json')
const targets = [
  { locale: 'ru', apiLocale: 'ru' },
  { locale: 'zh', apiLocale: 'zh-CN' },
  { locale: 'ja', apiLocale: 'ja' },
]

async function loadDictionary(file) {
  const source = await fs.readFile(file, 'utf8')
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const mod = new Module(file)
  mod.filename = file
  mod.paths = Module._nodeModulePaths(path.dirname(file))
  mod._compile(js, file)
  return { source, dictionary: mod.exports.dictionary }
}

function protect(text) {
  const values = []
  const protectedText = text.replace(/\{\{\w+\}\}|Sai Gon Wok|https?:\/\/\S+|\b[A-Z0-9]{2,}-[A-Z0-9-]+\b/g, value => {
    const token = `ZXQPH${values.length}QXZ`
    values.push(value)
    return token
  })
  return { protectedText, values }
}

function restore(text, values) {
  let result = text
  values.forEach((value, index) => {
    const token = `ZXQPH${index}QXZ`
    result = result.replaceAll(token, value)
  })
  return result
}

async function translateBatch(texts, target) {
  const separator = '[[[SGWSEP9F3A]]]'
  const protectedItems = texts.map(protect)
  const query = protectedItems.map(item => item.protectedText).join(`\n${separator}\n`)
  const url = new URL('https://translate.googleapis.com/translate_a/single')
  for (const [key, value] of Object.entries({ client: 'gtx', sl: 'en', tl: target, dt: 't', q: query })) {
    url.searchParams.set(key, value)
  }

  let lastError
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = await response.json()
      const translated = payload[0].map(part => part[0]).join('')
      const parts = translated.split(separator).map(value => value.trim())
      if (parts.length !== texts.length) throw new Error(`separator mismatch: ${parts.length}/${texts.length}`)
      return parts.map((value, index) => restore(value, protectedItems[index].values))
    } catch (error) {
      lastError = error
      await new Promise(resolve => setTimeout(resolve, 600 * attempt))
    }
  }
  throw lastError
}

function makeBatches(items) {
  const batches = []
  let current = []
  let length = 0
  for (const item of items) {
    if (current.length && (current.length >= 24 || length + item.text.length > 2800)) {
      batches.push(current)
      current = []
      length = 0
    }
    current.push(item)
    length += item.text.length
  }
  if (current.length) batches.push(current)
  return batches
}

function objectSource(locale, values) {
  const lines = Object.entries(values).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`)
  return `const ${locale}: Dict = {\n${lines.join('\n')}\n}\n\n`
}

async function main() {
  let cache = {}
  try { cache = JSON.parse(await fs.readFile(cacheFile, 'utf8')) } catch {}

  const files = [
    path.join(root, 'frontend/src/i18n/dictionary.ts'),
    path.join(root, 'backend/src/i18n/dictionary.ts'),
  ]

  for (const file of files) {
    const { source, dictionary } = await loadDictionary(file)
    const english = dictionary.en
    const translatedObjects = {}

    for (const target of targets) {
      cache[target.locale] ??= {}
      const missing = Object.entries(english)
        .filter(([, text]) => cache[target.locale][text] === undefined)
        .map(([key, text]) => ({ key, text }))
      const batches = makeBatches(missing)

      for (let index = 0; index < batches.length; index += 1) {
        const batch = batches[index]
        const translations = await translateBatch(batch.map(item => item.text), target.apiLocale)
        batch.forEach((item, itemIndex) => { cache[target.locale][item.text] = translations[itemIndex] })
        await fs.writeFile(cacheFile, JSON.stringify(cache, null, 2))
        process.stdout.write(`${path.basename(path.dirname(file))}:${target.locale} ${index + 1}/${batches.length}\r`)
      }
      process.stdout.write('\n')
      translatedObjects[target.locale] = Object.fromEntries(
        Object.entries(english).map(([key, text]) => [key, cache[target.locale][text]]),
      )
    }

    const marker = 'export const dictionary:'
    const markerIndex = source.indexOf(marker)
    if (markerIndex < 0) throw new Error(`Dictionary export not found: ${file}`)
    const prefix = source.slice(0, markerIndex)
    const suffix = source.slice(markerIndex)
    const generated = targets.map(target => objectSource(target.locale, translatedObjects[target.locale])).join('')
    const next = (prefix + generated + suffix)
      .replace("export const LOCALES = ['de', 'en'] as const", "export const LOCALES = ['de', 'en', 'ru', 'zh', 'ja'] as const")
      .replace('export const dictionary: Record<Locale, Dict> = { de, en }', 'export const dictionary: Record<Locale, Dict> = { de, en, ru, zh, ja }')
      .replace("  en: 'EN',\n", "  en: 'EN',\n  ru: 'RU',\n  zh: '中文',\n  ja: '日本語',\n")
      .replace("  en: 'en-GB',\n", "  en: 'en-GB',\n  ru: 'ru-RU',\n  zh: 'zh-CN',\n  ja: 'ja-JP',\n")
    await fs.writeFile(file, next)
  }
}

await main()
