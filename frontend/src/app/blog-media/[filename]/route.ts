import { NextResponse } from 'next/server'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import path from 'node:path'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TYPE_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
}

export async function GET(req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  if (!/^[A-Za-z0-9._-]+$/.test(filename) || filename.includes('..')) return new NextResponse('Bad request', { status: 400 })

  const type = TYPE_BY_EXT[filename.split('.').pop()?.toLowerCase() ?? '']
  if (!type) return new NextResponse('Not found', { status: 404 })

  const filePath = path.join(process.cwd(), 'public', 'blog-media', filename)
  try {
    const info = await stat(filePath)
    const range = req.headers.get('range')
    if (range && type.startsWith('video/')) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(range)
      if (!match) return new NextResponse(null, { status: 416 })
      const start = Number(match[1])
      const end = match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1
      if (start > end || start >= info.size) return new NextResponse(null, { status: 416 })
      const stream = Readable.toWeb(createReadStream(filePath, { start, end })) as ReadableStream
      return new NextResponse(stream, {
        status: 206,
        headers: {
          'Content-Type': type,
          'Content-Length': String(end - start + 1),
          'Content-Range': `bytes ${start}-${end}/${info.size}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=604800, immutable',
        },
      })
    }

    if (type.startsWith('video/')) {
      const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream
      return new NextResponse(stream, {
        headers: {
          'Content-Type': type,
          'Content-Length': String(info.size),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=604800, immutable',
        },
      })
    }

    const buffer = await readFile(filePath)
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': type,
        'Content-Length': String(buffer.length),
        'Accept-Ranges': 'none',
        'Cache-Control': 'public, max-age=604800, immutable',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
