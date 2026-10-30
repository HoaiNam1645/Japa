import 'server-only'

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { BlogMediaVideo, BlogPost, BlogStatus } from '@/data/blog'
import type { Locale } from '@/i18n/dictionary'

const STORE_PATH = process.env.BLOG_DATA_PATH
  ?? path.join(process.cwd(), 'data', 'blog-posts.json')

export interface BlogPostInput {
  content: string
  category: string
  status: BlogStatus
  images: string[]
  videos: BlogMediaVideo[]
  locale: Locale
}

export async function listStoredBlogPosts(): Promise<BlogPost[]> {
  try {
    const raw = await readFile(STORE_PATH, 'utf8')
    const value = JSON.parse(raw) as unknown
    return Array.isArray(value) ? value as BlogPost[] : []
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
}

export async function getStoredBlogPost(id: string): Promise<BlogPost | null> {
  return (await listStoredBlogPosts()).find(post => post.id === id) ?? null
}

export async function createStoredBlogPost(input: BlogPostInput): Promise<BlogPost> {
  const posts = await listStoredBlogPosts()
  const post = buildPost(input)
  posts.unshift(post)
  await save(posts)
  return post
}

export async function upsertStoredBlogPost(
  id: string,
  input: BlogPostInput,
  fallback?: BlogPost,
): Promise<BlogPost> {
  const posts = await listStoredBlogPosts()
  const index = posts.findIndex(post => post.id === id)
  const existing = index >= 0 ? posts[index] : fallback
  const post = buildPost(input, existing, id)
  if (index >= 0) posts[index] = post
  else posts.unshift(post)
  await save(posts)
  return post
}

function buildPost(input: BlogPostInput, existing?: BlogPost, forcedId?: string): BlogPost {
  const content = input.content.trim()
  const sections = content.split(/\n\s*\n/).map(value => value.trim()).filter(Boolean)
  const title = sections[0]?.split('\n').find(Boolean)?.trim() || 'JAPA Restaurant'
  const excerpt = sections[0] ?? title
  const publishedAt = input.status === 'published'
    ? existing?.status === 'published' && existing.publishedAt
      ? existing.publishedAt
      : new Date().toISOString()
    : null

  return {
    id: forcedId ?? `post-${Date.now()}-${randomUUID().slice(0, 8)}`,
    slug: existing?.slug ?? `${slugify(title)}-${Date.now().toString(36)}`,
    status: input.status,
    category: input.category,
    categoryLabel: input.category,
    coverImage: input.images[0] ?? input.videos[0]?.poster ?? '/menu/vorspeise-platte.jpg',
    coverVideo: input.videos[0]?.src,
    images: input.images.slice(0, 5),
    videos: input.videos.slice(0, 3),
    author: existing?.author ?? 'JAPA Restaurant',
    publishedAt,
    scheduledAt: null,
    featured: existing?.featured ?? false,
    readingMinutes: Math.max(1, Math.ceil(content.split(/\s+/).filter(Boolean).length / 180)),
    views: existing?.views ?? 0,
    translations: [{
      locale: input.locale,
      title,
      excerpt,
      seoTitle: title,
      seoDescription: excerpt.slice(0, 160),
      content: sections.slice(1).map(text => ({ type: 'paragraph' as const, text })),
    }],
  }
}

async function save(posts: BlogPost[]): Promise<void> {
  await mkdir(path.dirname(STORE_PATH), { recursive: true })
  const temporary = `${STORE_PATH}.${process.pid}.${randomUUID()}.tmp`
  await writeFile(temporary, `${JSON.stringify(posts, null, 2)}\n`, 'utf8')
  await rename(temporary, STORE_PATH)
}

function slugify(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
  return slug || 'japa-post'
}
