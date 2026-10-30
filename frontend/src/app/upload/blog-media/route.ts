import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const IMAGE_MAX_BYTES = 8 * 1024 * 1024
const VIDEO_MAX_BYTES = 50 * 1024 * 1024
const EXT_BY_TYPE: Record<string, { ext: string; kind: 'image' | 'video' }> = {
  'image/jpeg': { ext: 'jpg', kind: 'image' },
  'image/png': { ext: 'png', kind: 'image' },
  'image/webp': { ext: 'webp', kind: 'image' },
  'video/mp4': { ext: 'mp4', kind: 'video' },
  'video/webm': { ext: 'webm', kind: 'video' },
  'video/quicktime': { ext: 'mov', kind: 'video' },
}

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? 'http://127.0.0.1:4000'

async function isAdmin(req: Request): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true
  const cookie = req.headers.get('cookie')
  if (!cookie) return false
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { cookie },
      cache: 'no-store',
    })
    if (!response.ok) return false
    const data = (await response.json()) as { user?: { role?: string } }
    return data.user?.role === 'admin'
  } catch {
    return false
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'INVALID_FORM' }, { status: 400 })
  }

  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'NO_FILE' }, { status: 400 })

  const mediaType = EXT_BY_TYPE[file.type]
  if (!mediaType) return NextResponse.json({ error: 'UNSUPPORTED_TYPE' }, { status: 415 })
  if (file.size === 0) return NextResponse.json({ error: 'EMPTY_FILE' }, { status: 400 })

  const maxBytes = mediaType.kind === 'image' ? IMAGE_MAX_BYTES : VIDEO_MAX_BYTES
  if (file.size > maxBytes) return NextResponse.json({ error: 'FILE_TOO_LARGE', kind: mediaType.kind }, { status: 413 })

  const filename = `${Date.now()}-${randomUUID()}.${mediaType.ext}`
  const directory = path.join(process.cwd(), 'public', 'blog-media')
  try {
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()))
  } catch (error) {
    console.error('[blog-media] write failed:', error)
    return NextResponse.json({ error: 'WRITE_FAILED' }, { status: 500 })
  }

  return NextResponse.json({ url: `/blog-media/${filename}`, kind: mediaType.kind }, { status: 201 })
}
