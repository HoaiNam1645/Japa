'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import { blogPosts, formatBlogDate, getBlogTranslation, type BlogPost, type BlogStatus } from '@/data/blog'
import { useI18n } from '@/i18n/I18nContext'
import { DATE_LOCALE, type TKey } from '@/i18n/dictionary'

const statusClass: Record<BlogStatus, string> = {
  published: 'bg-success-50 text-success-700',
  draft: 'bg-warning-50 text-warning-700',
  deleted: 'bg-error-50 text-error-700',
}

export default function AdminBlogPage() {
  const { t, locale } = useI18n()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | BlogStatus>('all')
  const [view, setView] = useState<'table' | 'cards'>('table')
  const [allPosts, setAllPosts] = useState<BlogPost[]>(blogPosts)

  useEffect(() => {
    let cancelled = false
    void fetch('/blog-admin/posts', { cache: 'no-store' })
      .then(async response => {
        if (!response.ok) return
        const data = await response.json() as { posts: BlogPost[] }
        if (cancelled) return
        const merged = new Map(blogPosts.map(post => [post.id, post]))
        for (const post of data.posts) merged.set(post.id, post)
        setAllPosts([...merged.values()].sort((a, b) => {
          const aTime = new Date(a.publishedAt ?? 0).getTime()
          const bTime = new Date(b.publishedAt ?? 0).getTime()
          return bTime - aTime
        }))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const posts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(DATE_LOCALE[locale])
    return allPosts.filter(post => {
      const copy = getBlogTranslation(post)
      const category = t(`blog.category.${post.category}` as TKey)
      return (status === 'all' || post.status === status) && (!needle || `${copy.title} ${category} ${post.author}`.toLocaleLowerCase(DATE_LOCALE[locale]).includes(needle))
    })
  }, [allPosts, locale, query, status, t])

  const published = allPosts.filter(post => post.status === 'published').length
  const drafts = allPosts.filter(post => post.status === 'draft').length
  const deleted = allPosts.filter(post => post.status === 'deleted').length

  return (
    <>
      <AdminPageHeader
        eyebrow={t('admin.blog.eyebrow')}
        title={t('admin.blog.title')}
        subtitle={t('admin.blog.subtitle')}
        actions={<Link href="/admin/blog/new" className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"><span className="text-lg leading-none">+</span>{t('admin.blog.new')}</Link>}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label={t('admin.blog.metric.all')} value={allPosts.length} />
        <Metric label={t('admin.blog.metric.published')} value={published} accent="text-success-600" />
        <Metric label={t('admin.blog.metric.deleted')} value={deleted} accent="text-error-600" />
        <Metric label={t('admin.blog.metric.drafts')} value={drafts} accent="text-warning-600" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('admin.blog.search')} className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm text-gray-800 outline-none focus:border-brand-400 focus:ring-3 focus:ring-brand-100" />
          </label>
          <div className="scrollbar-hide flex max-w-full gap-1 overflow-x-auto rounded-lg bg-gray-100 p-1">
            {(['all', 'draft', 'published', 'deleted'] as const).map(item => (
              <button key={item} onClick={() => setStatus(item)} className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition ${status === item ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>
                {item === 'all' ? t('admin.blog.filter.all') : t(`admin.blog.status.${item}` as TKey)}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg border border-gray-200 p-0.5">
            <button onClick={() => setView('table')} aria-label={t('admin.blog.view.table')} className={`rounded-md p-2 ${view === 'table' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg></button>
            <button onClick={() => setView('cards')} aria-label={t('admin.blog.view.cards')} className={`rounded-md p-2 ${view === 'cards' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg></button>
          </div>
        </div>

        {view === 'cards' ? (
          <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map(post => <AdminPostCard key={post.id} post={post} locale={locale} t={t} />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              <div className="grid grid-cols-[minmax(320px,1.5fr)_150px_140px_130px_70px] border-b border-gray-100 bg-gray-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                <span>{t('admin.blog.col.post')}</span><span>{t('admin.blog.col.status')}</span><span>{t('admin.blog.col.date')}</span><span>{t('admin.blog.col.performance')}</span><span />
              </div>
              {posts.map(post => {
                const copy = getBlogTranslation(post)
                return (
                  <div key={post.id} className="grid grid-cols-[minmax(320px,1.5fr)_150px_140px_130px_70px] items-center border-b border-gray-100 px-5 py-4 last:border-0 hover:bg-gray-50/70">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100"><Image src={post.coverImage} alt="" fill sizes="80px" className="object-cover" /></div>
                      <div className="min-w-0"><Link href={`/admin/blog/${post.id}`} className="block truncate text-sm font-semibold text-gray-900 hover:text-brand-600">{copy.title}</Link><div className="mt-1 flex gap-2 text-xs text-gray-500"><span>{t(`blog.category.${post.category}` as TKey)}</span><span>·</span><span>{post.author}</span></div></div>
                    </div>
                    <div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[post.status]}`}>{t(`admin.blog.status.${post.status}` as TKey)}</span></div>
                    <div className="text-xs text-gray-500">{formatBlogDate(post.publishedAt, DATE_LOCALE[locale])}</div>
                    <div><div className="text-sm font-semibold text-gray-800">{post.views.toLocaleString(DATE_LOCALE[locale])}</div><div className="text-xs text-gray-400">{t('admin.blog.views')}</div></div>
                    <div className="flex justify-end"><Link href={`/admin/blog/${post.id}`} aria-label={t('admin.blog.edit_aria')} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg></Link></div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {posts.length === 0 && <div className="py-16 text-center text-sm text-gray-500">{t('admin.blog.empty')}</div>}
      </div>
    </>
  )
}

function Metric({ label, value, accent = 'text-gray-900' }: { label: string; value: number; accent?: string }) {
  return <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><div className={`text-2xl font-semibold ${accent}`}>{value}</div><div className="mt-1 text-xs text-gray-500">{label}</div></div>
}

function AdminPostCard({ post, locale, t }: { post: (typeof blogPosts)[number]; locale: keyof typeof DATE_LOCALE; t: (key: TKey) => string }) {
  const copy = getBlogTranslation(post)
  return <article className="overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="relative aspect-[16/9]"><Image src={post.coverImage} alt="" fill sizes="33vw" className="object-cover" /><span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${statusClass[post.status]}`}>{t(`admin.blog.status.${post.status}` as TKey)}</span></div><div className="p-4"><p className="text-xs font-medium text-brand-600">{t(`blog.category.${post.category}` as TKey)}</p><Link href={`/admin/blog/${post.id}`} className="mt-1 line-clamp-2 block text-base font-semibold leading-6 text-gray-900 hover:text-brand-600">{copy.title}</Link><div className="mt-4 flex items-center justify-between text-xs text-gray-500"><span>{post.views.toLocaleString(DATE_LOCALE[locale])} {t('admin.blog.views')}</span><span>{formatBlogDate(post.publishedAt, DATE_LOCALE[locale])}</span></div></div></article>
}
