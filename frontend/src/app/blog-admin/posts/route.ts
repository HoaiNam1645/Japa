import { NextResponse } from 'next/server'
import { isBlogAdmin } from '@/lib/blogAdminAuth'
import { createStoredBlogPost, listStoredBlogPosts } from '@/lib/blogStore'
import { parseBlogPostInput } from '@/lib/blogRouteInput'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!(await isBlogAdmin(request))) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  return NextResponse.json({ posts: await listStoredBlogPosts() })
}

export async function POST(request: Request) {
  if (!(await isBlogAdmin(request))) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  const input = await parseBlogPostInput(request, 'published')
  if (input instanceof NextResponse) return input
  const post = await createStoredBlogPost(input)
  return NextResponse.json({ post }, { status: 201 })
}
