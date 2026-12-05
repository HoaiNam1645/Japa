import { NextResponse } from 'next/server'
import { hasRole } from '@/lib/serverAuth'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Upload ảnh MÓN ĂN từ admin UI → ghi public/dishes/<rand>.<ext>, trả {url:"/dishes/…"}.
// Chạy trên frontend (next start) — không nằm dưới /api (nginx route /api về backend).
// CHỈ ADMIN: route handler không giữ JWT secret nên xác thực bằng cách forward cookie
// sang backend GET /auth/me (JAPA backend) và yêu cầu role=admin.
// Serve lại file: GET /dishes/[filename] (next start không serve file public thêm lúc runtime).
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 8 * 1024 * 1024
const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png':  'png',
  'image/webp': 'webp',
}

const isAdmin = (req: Request) => hasRole(req, ['admin'])

export async function POST(req: Request) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'INVALID_FORM' }, { status: 400 })
  }

  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'NO_FILE' }, { status: 400 })

  const ext = EXT_BY_TYPE[file.type]
  if (!ext)                    return NextResponse.json({ error: 'UNSUPPORTED_TYPE' }, { status: 415 })
  if (file.size === 0)         return NextResponse.json({ error: 'EMPTY_FILE' }, { status: 400 })
  if (file.size > MAX_BYTES)   return NextResponse.json({ error: 'FILE_TOO_LARGE' }, { status: 413 })

  const bytes = Buffer.from(await file.arrayBuffer())
  const name  = `${Date.now()}-${randomUUID()}.${ext}`
  const dir   = path.join(process.cwd(), 'public', 'dishes')

  try {
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, name), bytes)
  } catch (e) {
    console.error('[dish-image] write failed:', e)
    return NextResponse.json({ error: 'WRITE_FAILED' }, { status: 500 })
  }

  return NextResponse.json({ url: `/dishes/${name}` }, { status: 201 })
}
