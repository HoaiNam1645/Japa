import type { Request, Response } from 'express'
import { z } from 'zod'
import { BadRequest, HttpError } from '@/lib/errors'
import { prisma } from '@/lib/prisma'

interface NominatimResult {
  display_name: string
  lat: string
  lon: string
  address?: {
    road?: string
    house_number?: string
    postcode?: string
    city?: string
    town?: string
    village?: string
    suburb?: string
    country?: string
  }
}

const searchSchema = z.object({
  q: z.string().trim().min(3).max(200),
  lang: z.enum(['vi', 'de', 'en', 'ru', 'zh', 'ja']).default('vi'),
})

const reverseSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
})

const cache = new Map<string, { expiresAt: number; value: unknown }>()
const CACHE_TTL_MS = 10 * 60_000
const UPSTREAM_INTERVAL_MS = 1_050
let lastUpstreamAt = 0
let upstreamQueue: Promise<void> = Promise.resolve()

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] }
  properties?: {
    osm_type?: string
    osm_id?: number
    type?: string
    name?: string
    street?: string
    housenumber?: string
    postcode?: string
    city?: string
    district?: string
    county?: string
    state?: string
    country?: string
  }
}

function cached<T>(key: string): T | undefined {
  const hit = cache.get(key)
  if (!hit) return undefined
  if (hit.expiresAt <= Date.now()) {
    cache.delete(key)
    return undefined
  }
  return hit.value as T
}

function putCache(key: string, value: unknown) {
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value })
  if (cache.size > 500) {
    const oldest = cache.keys().next().value
    if (oldest) cache.delete(oldest)
  }
}

async function fetchNominatim<T>(path: 'search' | 'reverse', params: URLSearchParams): Promise<T> {
  let resolveTurn!: () => void
  const previous = upstreamQueue
  upstreamQueue = new Promise<void>(resolve => { resolveTurn = resolve })

  await previous.catch(() => undefined)
  const waitMs = Math.max(0, lastUpstreamAt + UPSTREAM_INTERVAL_MS - Date.now())
  if (waitMs > 0) await new Promise(resolve => setTimeout(resolve, waitMs))

  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 8_000)
  try {
    lastUpstreamAt = Date.now()
    const response = await fetch(`https://nominatim.openstreetmap.org/${path}?${params}`, {
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'de',
        'User-Agent': 'JAPA-Restaurant/1.0 (https://japa.vn)',
      },
    })
    if (!response.ok) throw new HttpError(502, 'common.unknown_error', 'GEOCODING_UPSTREAM_ERROR')
    return await response.json() as T
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(502, 'common.unknown_error', 'GEOCODING_UNAVAILABLE')
  } finally {
    clearTimeout(timeout)
    resolveTurn()
  }
}

async function fetchPhoton(
  query: string,
  language: 'vi' | 'de' | 'en' | 'ru' | 'zh' | 'ja',
  bias?: { lat: number; lng: number },
): Promise<NominatimResult[]> {
  // Photon has inconsistent coverage outside German and English; keep results reliable.
  const upstreamLanguage = language === 'de' ? 'de' : 'en'
  const params = new URLSearchParams({
    q: query,
    lang: upstreamLanguage,
    limit: '15',
  })
  if (bias) {
    // Bias ranking toward the Admin-configured restaurant without restricting results.
    params.set('lat', String(bias.lat))
    params.set('lon', String(bias.lng))
  }
  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 8_000)
  try {
    const response = await fetch(`https://photon.komoot.io/api/?${params}`, {
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'JAPA-Restaurant/1.0 (https://japa.vn)',
      },
    })
    if (!response.ok) throw new HttpError(502, 'common.unknown_error', 'GEOCODING_UPSTREAM_ERROR')
    const data = await response.json() as { features?: PhotonFeature[] }
    const seen = new Set<string>()
    const results: NominatimResult[] = []

    for (const feature of data.features ?? []) {
      const coordinates = feature.geometry?.coordinates
      const p = feature.properties
      if (!coordinates || !p) continue
      const [lon, lat] = coordinates
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue

      const road = p.street ?? (p.type === 'street' ? p.name : undefined)
      const city = p.city ?? p.district ?? p.county
      const locality = [p.postcode, city].filter(Boolean).join(' ')
      const street = [road, p.housenumber].filter(Boolean).join(' ')
      const label = [street || p.name, locality, p.country].filter(Boolean).join(', ')
      if (!label) continue

      const dedupeKey = `${lat.toFixed(6)},${lon.toFixed(6)}:${label.toLocaleLowerCase(language)}`
      if (seen.has(dedupeKey)) continue
      seen.add(dedupeKey)
      results.push({
        display_name: label,
        lat: String(lat),
        lon: String(lon),
        address: {
          road,
          house_number: p.housenumber,
          postcode: p.postcode,
          city,
          country: p.country,
        },
      })
      if (results.length >= 10) break
    }
    return results
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(502, 'common.unknown_error', 'GEOCODING_UNAVAILABLE')
  } finally {
    clearTimeout(timeout)
  }
}

export async function search(req: Request, res: Response) {
  const parsed = searchSchema.safeParse(req.query)
  if (!parsed.success) throw BadRequest('common.invalid_request', 'INVALID_GEOCODING_QUERY')

  const query = parsed.data.q.replace(/\s+/g, ' ')
  const { lang } = parsed.data
  const store = await prisma.storeSettings.findUnique({
    where: { id: 1 },
    select: { lat: true, lng: true },
  })
  const bias = store?.lat != null && store.lng != null
    ? { lat: Number(store.lat), lng: Number(store.lng) }
    : undefined
  const biasKey = bias ? `${bias.lat.toFixed(4)},${bias.lng.toFixed(4)}` : 'none'
  const key = `search:${lang}:${biasKey}:${query.toLocaleLowerCase(lang)}`
  let results = cached<NominatimResult[]>(key)
  if (!results) {
    results = await fetchPhoton(query, lang, bias)
    putCache(key, results)
  }

  res.set('Cache-Control', 'private, max-age=60')
  res.json({ results })
}

export async function reverse(req: Request, res: Response) {
  const parsed = reverseSchema.safeParse(req.query)
  if (!parsed.success) throw BadRequest('common.invalid_request', 'INVALID_GEOCODING_COORDINATES')

  const { lat, lng } = parsed.data
  const key = `reverse:${lat.toFixed(5)},${lng.toFixed(5)}`
  let result = cached<NominatimResult | null>(key)
  if (result === undefined) {
    const params = new URLSearchParams({
      format: 'json',
      addressdetails: '1',
      'accept-language': 'de',
      lat: String(lat),
      lon: String(lng),
    })
    result = await fetchNominatim<NominatimResult>('reverse', params)
    putCache(key, result)
  }

  res.set('Cache-Control', 'private, max-age=60')
  res.json({ result })
}
