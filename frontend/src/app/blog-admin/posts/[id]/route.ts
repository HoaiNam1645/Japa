import { NextResponse } from 'next/server'
import { blogPosts } from '@/data/blog'
import { isBlogAdmin } from '@/lib/blogAdminAuth'
import { getStoredBlogPost, upsertStoredBlogPost } from '@/lib/blogStore'
import { parseBlogPostInput } from '@/lib/blogRouteInput'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isBlogAdmin(request))) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  const { id } = await context.params
  const post = await getStoredBlogPost(id) ?? blogPosts.find(item => item.id === id) ?? null
  if (!post) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  return NextResponse.json({ post })
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isBlogAdmin(request))) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  const { id } = await context.params
  const input = await parseBlogPostInput(request)
  if (input instanceof NextResponse) return input
  const fallback = blogPosts.find(item => item.id === id)
  const post = await upsertStoredBlogPost(id, input, fallback)
  return NextResponse.json({ post })
}
