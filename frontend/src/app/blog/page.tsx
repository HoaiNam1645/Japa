import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BlogIndex from '@/components/blog/BlogIndex'
import { publishedBlogPosts } from '@/data/blog'
import { listStoredBlogPosts } from '@/lib/blogStore'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'JAPA Journal — Esskultur, Zutaten und Geschichten',
  description: 'Geschichten aus der JAPA Küche: japanische Esskultur, saisonale Zutaten, Handwerk und Einblicke hinter die Kulissen.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'JAPA Journal',
    description: 'Japanische Esskultur, Handwerk und Geschichten aus unserer Küche in Da Nang.',
    type: 'website',
    images: ['/menu/tom-rang-bo-toi.jpg'],
  },
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ post?: string }> }) {
  const { post } = await searchParams
  const overrides = await listStoredBlogPosts()
  const merged = new Map(publishedBlogPosts.map(item => [item.id, item]))
  for (const item of overrides) {
    if (item.status === 'published') merged.set(item.id, item)
    else merged.delete(item.id)
  }
  const posts = [...merged.values()].sort((a, b) =>
    new Date(b.publishedAt ?? 0).getTime() - new Date(a.publishedAt ?? 0).getTime(),
  )

  return (
    <>
      <Header />
      <main className="menu-background min-h-screen text-white">
        <BlogIndex posts={posts} initialPostSlug={post} />
      </main>
      <Footer />
    </>
  )
}
