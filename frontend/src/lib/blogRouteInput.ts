import 'server-only'

import { NextResponse } from 'next/server'
import type { BlogPostInput } from '@/lib/blogStore'
import { LOCALES } from '@/i18n/dictionary'

export async function parseBlogPostInput(
  request: Request,
  forcedStatus?: BlogPostInput['status'],
): Promise<BlogPostInput | NextResponse> {
  const body = await request.json().catch(() => null) as Partial<BlogPostInput> | null
  if (!body || typeof body.content !== 'string' || typeof body.category !== 'string') {
    return NextResponse.json({ error: 'INVALID_BODY' }, { status: 400 })
  }
  const status = forcedStatus ?? body.status
  if (!status || !['draft', 'published', 'deleted'].includes(status)) {
    return NextResponse.json({ error: 'INVALID_STATUS' }, { status: 400 })
  }
  const locale = body.locale && (LOCALES as readonly string[]).includes(body.locale) ? body.locale : 'vi'
  const images = Array.isArray(body.images) ? body.images.filter(value => typeof value === 'string').slice(0, 5) : []
  const videos = Array.isArray(body.videos)
    ? body.videos.filter(value => value && typeof value.src === 'string').slice(0, 3)
    : []
  if (status === 'published' && (!body.content.trim() || (images.length === 0 && videos.length === 0))) {
    return NextResponse.json({ error: 'CONTENT_AND_MEDIA_REQUIRED' }, { status: 400 })
  }
  return { content: body.content, category: body.category, status, images, videos, locale }
}
