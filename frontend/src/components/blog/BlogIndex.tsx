'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { formatBlogDate, getBlogBody, getBlogImages, getBlogTranslation, getBlogVideos, type BlogPost } from '@/data/blog'
import { useI18n } from '@/i18n/I18nContext'
import { DATE_LOCALE, type TKey } from '@/i18n/dictionary'

const POSTS_PER_PAGE = 3

export default function BlogIndex({ posts, initialPostSlug }: { posts: BlogPost[]; initialPostSlug?: string }) {
  const { t, locale } = useI18n()
  const [query, setQuery] = useState('')
  const [mediaFilter, setMediaFilter] = useState<'all' | 'video'>('all')
  const [page, setPage] = useState(1)
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(() => posts.find(post => post.slug === initialPostSlug) ?? null)

  useEffect(() => {
    setSelectedPost(posts.find(post => post.slug === initialPostSlug) ?? null)
  }, [initialPostSlug, posts])

  useEffect(() => {
    if (!selectedPost) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePost()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [selectedPost])

  const closePost = () => {
    setSelectedPost(null)
    window.history.replaceState(null, '', '/blog')
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(DATE_LOCALE[locale])
    return posts.filter(post => {
      if (mediaFilter === 'video' && getBlogVideos(post).length === 0) return false
      if (!needle) return true
      const copy = getBlogTranslation(post, locale)
      return `${copy.title} ${copy.excerpt} ${t(`blog.category.${post.category}` as TKey)}`.toLocaleLowerCase(DATE_LOCALE[locale]).includes(needle)
    })
  }, [locale, mediaFilter, posts, query, t])

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE))
  const visiblePosts = filtered.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)

  useEffect(() => {
    setPage(1)
  }, [query, mediaFilter])

  useEffect(() => {
    setPage(current => Math.min(current, totalPages))
  }, [totalPages])

  const changePage = (nextPage: number) => {
    setPage(Math.min(Math.max(nextPage, 1), totalPages))
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  return (
    <div className="min-h-screen bg-transparent pb-16 pt-24 text-white sm:pt-28">
      <div className="mx-auto grid max-w-[1600px] items-start gap-6 px-0 py-5 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:px-8 xl:grid-cols-[210px_minmax(0,1fr)_320px] xl:gap-8">
        <aside className="sticky top-28 hidden lg:block">
          <nav className="space-y-1">
            <FeedNavButton active={mediaFilter === 'all'} icon={<HomeIcon />} label={t('blog.nav.feed')} onClick={() => setMediaFilter('all')} />
            <FeedNavButton active={mediaFilter === 'video'} icon={<PlayIcon />} label={t('blog.nav.videos')} onClick={() => setMediaFilter('video')} />
          </nav>
          <div className="mt-8 border-t border-gold/15 pt-6 text-xs leading-5 text-parchment/30">
            <p>© {new Date().getFullYear()} JAPA Restaurant</p>
            <p className="mt-2">{t('blog.footer.tagline')}</p>
          </div>
        </aside>

        <main className="min-w-0 space-y-5">
          <div className="mx-3 grid grid-cols-2 gap-2 sm:mx-0 lg:hidden">
            <FeedNavButton active={mediaFilter === 'all'} icon={<HomeIcon />} label={t('blog.nav.feed')} onClick={() => setMediaFilter('all')} />
            <FeedNavButton active={mediaFilter === 'video'} icon={<PlayIcon />} label={t('blog.nav.videos')} onClick={() => setMediaFilter('video')} />
          </div>
          <SearchField query={query} setQuery={setQuery} className="mx-3 sm:mx-0 xl:hidden" />

          {visiblePosts.length > 0 ? visiblePosts.map(post => <SocialPost key={post.id} post={post} />) : (
            <div className="mx-3 rounded-xl border border-dashed border-gold/20 px-5 py-20 text-center sm:mx-0">
              <p className="font-display text-2xl">{t('blog.empty')}</p>
              <button type="button" onClick={() => { setMediaFilter('all'); setQuery('') }} className="mt-4 text-sm font-bold text-gold">{t('blog.show_all')}</button>
            </div>
          )}
          <Pagination page={page} totalPages={totalPages} onChange={changePage} />
        </main>

        <aside className="sticky top-28 hidden space-y-5 xl:block">
          <SearchField query={query} setQuery={setQuery} />

          <section className="rounded-xl border border-white/12 bg-white/[.035] p-5">
            <div className="flex items-center justify-between"><h2 className="text-sm font-bold">{t('blog.popular')}</h2><span className="text-xs text-gold">{t('blog.all')}</span></div>
            <div className="mt-4 space-y-4">
              {posts.slice(0, 3).map((post, index) => {
                const copy = getBlogTranslation(post, locale)
                return <Link key={post.id} href={`/blog?post=${encodeURIComponent(post.slug)}`} scroll={false} className="group flex w-full gap-3 text-left"><span className="font-display text-2xl text-gold/45">0{index + 1}</span><span className="text-sm leading-5 text-parchment/65 group-hover:text-gold">{copy.title}</span></Link>
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-white/12 bg-[linear-gradient(180deg,#0b0b0b,#21100f)] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400">{t('blog.visit.eyebrow')}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{t('blog.visit.title')}</h2>
            <Link href="/#menu" className="mt-5 inline-flex w-full justify-center rounded-full bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-500">{t('blog.visit.cta')}</Link>
          </section>
        </aside>
      </div>

      {selectedPost && <PostViewer post={selectedPost} onClose={closePost} />}
    </div>
  )
}

function SocialPost({ post }: { post: BlogPost }) {
  const { t, locale } = useI18n()
  const copy = getBlogTranslation(post, locale)
  const body = getBlogBody(post, locale)
  const [liked, setLiked] = useState(false)
  const likeCount = Math.max(48, Math.round(post.views * 0.38)) + (liked ? 1 : 0)
  const images = getBlogImages(post)
  const videos = getBlogVideos(post)

  const sharePost = async () => {
    const url = `${window.location.origin}/blog?post=${encodeURIComponent(post.slug)}`
    try {
      if (navigator.share) await navigator.share({ title: copy.title, text: copy.excerpt, url })
      else await navigator.clipboard.writeText(url)
    } catch {
      // Closing the native share sheet is not an application error.
    }
  }

  return (
    <article className="overflow-hidden border-y border-white/12 bg-[#0b0b0b] sm:rounded-xl sm:border">
      <header className="flex items-center gap-3 px-4 py-4 sm:px-5">
        <div className="rounded-full bg-[linear-gradient(135deg,#ef1c1c,#d3a047)] p-[2px]">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#110d0b] bg-[#2b1711] font-display font-bold text-gold">J</div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><p className="truncate text-sm font-bold">japa.restaurant</p><VerifiedIcon className="h-3.5 w-3.5 text-red-500" /></div>
          <p className="truncate text-xs text-parchment/40">{t(`blog.category.${post.category}` as TKey)} · {formatBlogDate(post.publishedAt, DATE_LOCALE[locale])}</p>
        </div>
      </header>

      <PostMediaPreview post={post} title={copy.title} />

      <div className="px-4 pb-5 pt-3 sm:px-5">
        <div className="flex items-center gap-1">
          <ActionButton label={liked ? t('blog.unlike') : t('blog.like')} active={liked} onClick={() => setLiked(value => !value)}><HeartIcon filled={liked} /></ActionButton>
          <ActionButton label={t('blog.share')} onClick={sharePost}><ShareIcon /></ActionButton>
        </div>

        <p className="mt-2 text-sm font-bold">{likeCount.toLocaleString(DATE_LOCALE[locale])} {t('blog.likes')}</p>
        {(images.length > 1 || videos.length > 1) && <p className="mt-1 text-xs font-medium text-parchment/45">{images.length} {t('blog.photos')} · {videos.length} {t('blog.videos')}</p>}
        <div className="mt-2 text-sm leading-6 text-parchment/75">
          <span className="mr-2 font-bold text-parchment">japa.restaurant</span>
          <span>{body.split('\n')[0]}</span>
        </div>
        <Link href={`/blog?post=${encodeURIComponent(post.slug)}`} scroll={false} className="mt-2 block text-sm font-semibold text-gold hover:text-gold-light">{t('blog.more')}</Link>
      </div>
    </article>
  )
}

type DisplayMedia = { type: 'image' | 'video'; src: string; poster?: string }

function getPostMedia(post: BlogPost): DisplayMedia[] {
  const videos = getBlogVideos(post).map(video => ({ type: 'video' as const, ...video }))
  const images = getBlogImages(post).map(src => ({ type: 'image' as const, src }))
  return [...videos, ...images]
}

function PostMediaPreview({ post, title }: { post: BlogPost; title: string }) {
  const { t } = useI18n()
  const media = getPostMedia(post)
  const shown = media.slice(0, 4)
  const hiddenCount = media.length - shown.length
  const layout = shown.length === 1
    ? 'grid-cols-1 grid-rows-1'
    : shown.length === 2
      ? 'grid-cols-2 grid-rows-1'
      : 'grid-cols-2 grid-rows-2'

  return (
    <Link href={`/blog?post=${encodeURIComponent(post.slug)}`} scroll={false} aria-label={t('blog.open')} className={`relative grid aspect-[4/5] w-full gap-0.5 overflow-hidden bg-black text-left sm:aspect-[4/3] xl:aspect-[16/10] ${layout}`}>
      {shown.map((item, index) => {
        const prominent = shown.length === 3 && index === 0
        return (
          <div key={`${item.type}-${item.src}`} className={`relative min-h-0 overflow-hidden bg-black ${prominent ? 'row-span-2' : ''}`}>
            {item.type === 'video' ? (
              <video src={item.src} poster={item.poster} muted playsInline preload="metadata" className="h-full w-full object-cover transition duration-700 hover:scale-[1.02]" />
            ) : (
              <Image src={item.src} alt={index === 0 ? title : ''} fill sizes="(max-width: 680px) 50vw, 420px" className="object-cover transition duration-700 hover:scale-[1.02]" />
            )}
            {item.type === 'video' && <span className="pointer-events-none absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"><PlayTriangleIcon /></span>}
            {index === shown.length - 1 && hiddenCount > 0 && <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-bold text-white">+{hiddenCount}</span>}
          </div>
        )
      })}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
    </Link>
  )
}

function PostViewer({ post, onClose }: { post: BlogPost; onClose: () => void }) {
  const { t, locale } = useI18n()
  const copy = getBlogTranslation(post, locale)
  const body = getBlogBody(post, locale)
  const [liked, setLiked] = useState(false)
  const [activeMedia, setActiveMedia] = useState(0)
  const media = getPostMedia(post)
  const currentMedia = media[activeMedia] ?? media[0]

  useEffect(() => setActiveMedia(0), [post.id])

  const sharePost = async () => {
    const url = `${window.location.origin}/blog?post=${encodeURIComponent(post.slug)}`
    try {
      if (navigator.share) await navigator.share({ text: body, url })
      else await navigator.clipboard.writeText(url)
    } catch {
      // Closing the native share sheet is not an application error.
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-0 backdrop-blur-sm sm:p-5" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t('blog.viewer')}
        onMouseDown={event => event.stopPropagation()}
        className="relative grid h-full w-full max-w-[1380px] overflow-hidden bg-[#100c0a] shadow-2xl sm:h-[min(860px,calc(100dvh-40px))] sm:rounded-xl sm:border sm:border-gold/20 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.55fr)]"
      >
        <Link href="/blog" scroll={false} onClick={onClose} aria-label={t('blog.close')} className="absolute right-3 top-3 z-[60] hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/80 text-2xl text-white shadow-lg backdrop-blur transition hover:bg-black lg:flex">×</Link>

        <div className="flex min-h-[42dvh] min-w-0 flex-col overflow-hidden bg-black lg:min-h-0">
          <div className="relative min-h-0 flex-1">
            {currentMedia?.type === 'video' ? (
              <video key={currentMedia.src} src={currentMedia.src} poster={currentMedia.poster} controls autoPlay playsInline className="h-full w-full object-contain" />
            ) : currentMedia ? (
              <Image key={currentMedia.src} src={currentMedia.src} alt={copy.title} fill priority sizes="(max-width: 1024px) 100vw, 70vw" className="object-contain" />
            ) : null}
            {media.length > 1 && <>
              <button type="button" aria-label={t('blog.previous_media')} onClick={() => setActiveMedia(index => (index - 1 + media.length) % media.length)} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-xl text-white backdrop-blur hover:bg-black/80">‹</button>
              <button type="button" aria-label={t('blog.next_media')} onClick={() => setActiveMedia(index => (index + 1) % media.length)} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-xl text-white backdrop-blur hover:bg-black/80">›</button>
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur">{activeMedia + 1} / {media.length}</span>
            </>}
          </div>
          {media.length > 1 && <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-white/10 bg-[#090706] p-2">
            {media.map((item, index) => <button key={`${item.type}-${item.src}`} type="button" onClick={() => setActiveMedia(index)} aria-label={t('blog.show_media').replace('{{index}}', String(index + 1))} className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 bg-black ${index === activeMedia ? 'border-gold' : 'border-transparent opacity-55 hover:opacity-100'}`}>
              {item.type === 'video' ? <><video src={item.src} poster={item.poster} muted preload="metadata" className="h-full w-full object-cover" /><span className="absolute inset-0 flex items-center justify-center text-white"><PlayTriangleIcon /></span></> : <Image src={item.src} alt="" fill sizes="80px" className="object-cover" />}
            </button>)}
          </div>}
        </div>

        <div className="flex min-h-0 min-w-0 flex-col border-t border-gold/15 lg:border-l lg:border-t-0">
          <header className="flex items-center gap-3 border-b border-gold/12 px-4 py-4 sm:px-5">
            <div className="rounded-full bg-[linear-gradient(135deg,#ef1c1c,#d3a047)] p-[2px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#100c0a] bg-[#2b1711] font-display font-bold text-gold">J</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5"><p className="truncate text-sm font-bold">japa.restaurant</p><VerifiedIcon className="h-3.5 w-3.5 text-red-500" /></div>
              <p className="text-xs text-parchment/40">{t(`blog.category.${post.category}` as TKey)} · {formatBlogDate(post.publishedAt, DATE_LOCALE[locale])}</p>
            </div>
            <Link href="/blog" scroll={false} onClick={onClose} aria-label={t('blog.close')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-2xl text-white/75 hover:bg-white/10 lg:hidden">×</Link>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-parchment/78">{body}</p>
          </div>

          <footer className="border-t border-gold/12 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1">
              <ActionButton label={liked ? t('blog.unlike') : t('blog.like')} active={liked} onClick={() => setLiked(value => !value)}><HeartIcon filled={liked} /></ActionButton>
              <ActionButton label={t('blog.share')} onClick={sharePost}><ShareIcon /></ActionButton>
            </div>
          </footer>
        </div>
      </section>
    </div>
  )
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('blog.pagination')} className="mx-3 flex items-center justify-center gap-2 border-t border-white/12 bg-[#070707] px-3 pt-5 sm:mx-0">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label={t('blog.previous_page')} className="flex h-10 min-w-10 items-center justify-center rounded-lg border border-white/18 px-3 text-sm font-semibold text-white/70 transition hover:border-[#e3262e] hover:text-white disabled:cursor-not-allowed disabled:opacity-30">‹</button>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map(item => <button key={item} type="button" onClick={() => onChange(item)} aria-current={item === page ? 'page' : undefined} className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold transition ${item === page ? 'border-white bg-white text-[#0b0b0b]' : 'border-white/18 text-white/65 hover:border-[#e3262e] hover:text-white'}`}>{item}</button>)}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label={t('blog.next_page')} className="flex h-10 min-w-10 items-center justify-center rounded-lg border border-white/18 px-3 text-sm font-semibold text-white/70 transition hover:border-[#e3262e] hover:text-white disabled:cursor-not-allowed disabled:opacity-30">›</button>
    </nav>
  )
}

function FeedNavButton({ icon, label, active = false, onClick }: { icon: ReactNode; label: string; active?: boolean; onClick: () => void }) {
  return <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? 'bg-gold/10 font-bold text-gold' : 'text-parchment/55 hover:bg-white/[0.035] hover:text-parchment'}`}><span className="h-5 w-5">{icon}</span>{label}</button>
}

function SearchField({ query, setQuery, className = '' }: { query: string; setQuery: (value: string) => void; className?: string }) {
  const { t } = useI18n()
  return (
    <label className={`relative block ${className}`}>
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
      <input
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder={t('blog.search')}
        className="h-11 w-full rounded-lg border border-gold/20 bg-white/[0.04] pl-11 pr-4 text-sm text-parchment outline-none placeholder:text-parchment/30 focus:border-gold/60"
      />
    </label>
  )
}

function ActionButton({ children, label, active = false, className = '', onClick }: { children: ReactNode; label: string; active?: boolean; className?: string; onClick: () => void | Promise<void> }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={`rounded-full p-2 transition hover:bg-white/5 ${active ? 'text-red-500' : 'text-parchment hover:text-gold'} ${className}`}>{children}</button>
}

type IconProps = { className?: string }
const SearchIcon = ({ className = 'h-5 w-5' }: IconProps) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
const HomeIcon = ({ className = 'h-5 w-5' }: IconProps) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></svg>
const PlayIcon = ({ className = 'h-5 w-5' }: IconProps) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><path d="m10 8 6 4-6 4Z" /></svg>
const HeartIcon = ({ filled = false }: { filled?: boolean }) => <svg className="h-6 w-6" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
const ShareIcon = () => <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
const PlayTriangleIcon = () => <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 11 7-11 7Z" /></svg>
const VerifiedIcon = ({ className = 'h-4 w-4' }: IconProps) => <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.1 2.2 3-.5.9 2.9 2.8 1.3-1 2.9 2 2.2-2 2.2 1 2.9-2.8 1.3-.9 2.9-3-.5L12 22l-2.1-2.2-3 .5-.9-2.9-2.8-1.3 1-2.9-2-2.2 2-2.2-1-2.9L6 6.6l.9-2.9 3 .5Zm-1.2 14.1 5.9-5.9-1.4-1.4-4.5 4.5-2.1-2.1-1.4 1.4Z" /></svg>
