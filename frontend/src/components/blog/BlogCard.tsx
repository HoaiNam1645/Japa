import Image from 'next/image'
import Link from 'next/link'
import { formatBlogDate, getBlogTranslation, type BlogPost } from '@/data/blog'

interface BlogCardProps {
  post: BlogPost
  priority?: boolean
  compact?: boolean
}

export default function BlogCard({ post, priority = false, compact = false }: BlogCardProps) {
  const copy = getBlogTranslation(post)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-gold/15 bg-[linear-gradient(145deg,rgba(31,18,14,0.96),rgba(14,10,8,0.98))] shadow-[0_24px_60px_-40px_rgba(0,0,0,0.95)] transition duration-500 hover:-translate-y-1 hover:border-gold/45 hover:shadow-[0_28px_70px_-34px_rgba(85,19,7,0.65)]">
      <Link href={`/blog/${post.slug}`} className={`relative block overflow-hidden ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        <Image
          src={post.coverImage}
          alt={copy.title}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-[1.045]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120b08] via-transparent to-transparent" />
        {post.coverVideo && (
          <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md">
            <svg className="ml-0.5 h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.16em]">
          <span className="font-bold text-red-400">{post.categoryLabel}</span>
          <span className="h-1 w-1 rounded-full bg-gold/45" />
          <time className="text-parchment/45" dateTime={post.publishedAt ?? undefined}>
            {formatBlogDate(post.publishedAt)}
          </time>
        </div>

        <h2 className="font-display text-2xl font-semibold leading-[1.18] text-parchment transition-colors group-hover:text-gold">
          <Link href={`/blog/${post.slug}`}>{copy.title}</Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-parchment/58">{copy.excerpt}</p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-gold/12 pt-5 text-xs text-parchment/45">
          <span>{post.readingMinutes} Min. Lesezeit</span>
          <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-2 font-bold text-gold transition-all group-hover:gap-3">
            Weiterlesen
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
