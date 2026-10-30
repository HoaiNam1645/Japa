'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { blogCategories, getBlogBody, type BlogMediaVideo, type BlogPost, type BlogStatus } from '@/data/blog'
import { useI18n } from '@/i18n/I18nContext'
import type { TKey } from '@/i18n/dictionary'

export default function BlogEditor({ initialPost, postId }: { initialPost?: BlogPost; postId?: string }) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const isNew = !postId
  const [content, setContent] = useState(initialPost ? getBlogBody(initialPost, locale) : '')
  const [category, setCategory] = useState(initialPost?.category ?? 'culture')
  const [status, setStatus] = useState<BlogStatus>(initialPost?.status ?? 'draft')
  const [images, setImages] = useState<string[]>(() => (initialPost?.images?.length ? initialPost.images : initialPost?.coverImage ? [initialPost.coverImage] : []).slice(0, 5))
  const [videos, setVideos] = useState<BlogMediaVideo[]>(() => (initialPost?.videos?.length ? initialPost.videos : initialPost?.coverVideo ? [{ src: initialPost.coverVideo, poster: initialPost.coverImage }] : []).slice(0, 3))
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty'>('saved')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [loadingPost, setLoadingPost] = useState(Boolean(postId && !initialPost))
  const hydratedRef = useRef(false)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true
      return
    }
    setSaveState('dirty')
  }, [content, category, status, images, videos])

  useEffect(() => {
    if (!postId) return
    let cancelled = false
    void fetch(`/blog-admin/posts/${encodeURIComponent(postId)}`, { cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('LOAD_FAILED')
        const data = await response.json() as { post: BlogPost }
        if (cancelled) return
        const post = data.post
        setContent(getBlogBody(post, locale))
        setCategory(post.category)
        setStatus(post.status)
        setImages((post.images?.length ? post.images : post.coverImage ? [post.coverImage] : []).slice(0, 5))
        setVideos((post.videos?.length ? post.videos : post.coverVideo ? [{ src: post.coverVideo, poster: post.coverImage }] : []).slice(0, 3))
        setSaveState('saved')
      })
      .catch(() => {
        if (!initialPost && !cancelled) setSaveError(t('admin.blog.editor.load_failed'))
      })
      .finally(() => { if (!cancelled) setLoadingPost(false) })
    return () => { cancelled = true }
  }, [initialPost, locale, postId, t])

  const generatedTitle = useMemo(() => {
    const firstLine = content.split('\n').find(line => line.trim())?.trim() ?? ''
    return firstLine.length > 72 ? `${firstLine.slice(0, 69)}…` : firstLine
  }, [content])

  const categoryLabel = t(`blog.category.${category}` as TKey)
  const canPublish = content.trim().length > 0 && (images.length > 0 || videos.length > 0)
  const effectiveStatus: BlogStatus = isNew ? 'published' : status
  const canSave = effectiveStatus !== 'published' || canPublish
  const actionLabel = isNew
    ? t('admin.blog.editor.post')
    : status === 'draft'
    ? t('admin.blog.editor.save_draft')
    : status === 'deleted'
      ? t('admin.blog.editor.delete')
      : t('admin.blog.editor.post')

  async function savePost() {
    if (!canSave || saveState === 'saving') return
    setSaveState('saving')
    setSaveError(null)
    try {
      const response = await fetch(
        isNew ? '/blog-admin/posts' : `/blog-admin/posts/${encodeURIComponent(postId)}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, category, status: effectiveStatus, images, videos, locale }),
        },
      )
      const data = await response.json().catch(() => null) as { post?: BlogPost } | null
      if (!response.ok || !data?.post) throw new Error('SAVE_FAILED')
      setSaveState('saved')
      if (isNew) router.replace(`/admin/blog/${data.post.id}`)
      router.refresh()
    } catch {
      setSaveState('dirty')
      setSaveError(t('admin.blog.editor.save_failed'))
    }
  }

  async function uploadFiles(kind: 'image' | 'video', files: FileList | null) {
    if (!files?.length) return
    const remaining = kind === 'image' ? 5 - images.length : 3 - videos.length
    const selected = Array.from(files).slice(0, remaining)
    if (!selected.length) return

    setUploading(kind)
    setUploadError(null)
    try {
      const uploaded: string[] = []
      for (const file of selected) {
        const form = new FormData()
        form.append('file', file)
        const response = await fetch('/upload/blog-media', { method: 'POST', body: form })
        const data = (await response.json().catch(() => null)) as { url?: string; error?: string; kind?: string } | null
        if (!response.ok || !data?.url) {
          if (data?.error === 'FILE_TOO_LARGE') throw new Error(kind === 'image' ? t('admin.blog.upload.image_too_large') : t('admin.blog.upload.video_too_large'))
          if (data?.error === 'UNSUPPORTED_TYPE') throw new Error(t('admin.blog.upload.unsupported'))
          throw new Error(t('admin.blog.upload.failed'))
        }
        uploaded.push(data.url)
      }

      if (kind === 'image') setImages(current => [...current, ...uploaded].slice(0, 5))
      else setVideos(current => [...current, ...uploaded.map(src => ({ src }))].slice(0, 3))
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : t('admin.blog.upload.failed'))
    } finally {
      setUploading(null)
      if (imageInputRef.current) imageInputRef.current.value = ''
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/admin/blog" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold text-gray-900 sm:text-2xl">{initialPost ? t('admin.blog.editor.edit') : t('admin.blog.editor.new')}</h1>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
              <span className={`h-1.5 w-1.5 rounded-full ${saveState === 'saving' ? 'animate-pulse bg-warning-500' : saveState === 'dirty' ? 'bg-gray-400' : 'bg-success-500'}`} />
              {saveState === 'saving' ? t('admin.blog.editor.saving') : saveState === 'dirty' ? t('admin.blog.editor.unsaved') : t('admin.blog.editor.saved')}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => setPreview(true)} className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:flex-none">{t('admin.blog.editor.preview')}</button>
          <button type="button" onClick={() => void savePost()} disabled={!canSave || saveState === 'saving' || loadingPost} className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${!isNew && status === 'deleted' ? 'bg-error-600 hover:bg-error-500' : 'bg-brand-500 hover:bg-brand-600'}`}>
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4 sm:px-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-700 font-display text-lg font-bold text-white">J</div>
            <div><p className="text-sm font-semibold text-gray-900">JAPA Restaurant</p><p className="text-xs text-gray-500">{t('admin.blog.editor.public_post')}</p></div>
          </div>

          <div className="p-4 sm:p-6">
            <label htmlFor="post-content" className="text-sm font-semibold text-gray-800">{t('admin.blog.editor.content')}</label>
            <p className="mt-1 text-xs text-gray-500">{t('admin.blog.editor.content_hint')}</p>
            <textarea
              id="post-content"
              rows={12}
              value={content}
              onChange={event => setContent(event.target.value)}
              placeholder={t('admin.blog.editor.placeholder')}
              className="mt-4 w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-[15px] leading-7 text-gray-800 outline-none placeholder:text-gray-400 focus:border-brand-400 focus:ring-3 focus:ring-brand-100"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-gray-400"><span>{t('admin.blog.editor.line_breaks')}</span><span>{content.length} {t('admin.blog.editor.characters')}</span></div>

            <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-gray-950">
              <div className="grid grid-cols-2 gap-px bg-white/10 p-px sm:grid-cols-3">
                {videos.map((item, index) => <div key={item.src} className="group relative aspect-video overflow-hidden bg-black">
                  <video src={item.src} poster={item.poster} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                  <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-1 text-[10px] font-bold text-white">{t('admin.blog.editor.video')} {index + 1}</span>
                  <button type="button" onClick={() => setVideos(current => current.filter(video => video.src !== item.src))} aria-label={t('admin.blog.editor.remove_video')} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100">×</button>
                </div>)}
                {images.map((src, index) => <div key={src} className="group relative aspect-video overflow-hidden bg-black">
                  <Image src={src} alt="" fill sizes="300px" className="object-cover" />
                  <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-1 text-[10px] font-bold text-white">{t('admin.blog.editor.photo')} {index + 1}</span>
                  <button type="button" onClick={() => setImages(current => current.filter(image => image !== src))} aria-label={t('admin.blog.editor.remove_image')} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100">×</button>
                </div>)}
                {images.length === 0 && videos.length === 0 && <div className="col-span-full flex aspect-[16/6] items-center justify-center text-sm text-white/45">{t('admin.blog.editor.no_media')}</div>}
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-gray-900 p-3">
                <input ref={imageInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={event => void uploadFiles('image', event.target.files)} />
                <input ref={videoInputRef} type="file" multiple accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={event => void uploadFiles('video', event.target.files)} />
                <button type="button" disabled={images.length >= 5 || uploading !== null} onClick={() => imageInputRef.current?.click()} className="rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35">{uploading === 'image' ? t('admin.blog.upload.uploading') : t('admin.blog.editor.add_image')} ({images.length}/5)</button>
                <button type="button" disabled={videos.length >= 3 || uploading !== null} onClick={() => videoInputRef.current?.click()} className="rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35">{uploading === 'video' ? t('admin.blog.upload.uploading') : t('admin.blog.editor.add_video')} ({videos.length}/3)</button>
                <span className="ml-auto text-xs text-white/45">{t('admin.blog.editor.media_limit')}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-400">{t('admin.blog.upload.hint')}</p>
            {uploadError && <p role="alert" className="mt-2 rounded-lg bg-error-50 px-3 py-2 text-sm text-error-700">{uploadError}</p>}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">{t('admin.blog.editor.settings')}</h2>
            {!isNew && <label className="mt-4 block text-xs font-medium text-gray-600">{t('admin.blog.editor.status')}
              <select value={status} onChange={event => setStatus(event.target.value as BlogStatus)} className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none focus:border-brand-400">
                {(['draft', 'published', 'deleted'] as const).map(item => <option key={item} value={item}>{t(`admin.blog.status.${item}` as TKey)}</option>)}
              </select>
            </label>}
            <label className="mt-4 block text-xs font-medium text-gray-600">{t('admin.blog.editor.category')}
              <select value={category} onChange={event => setCategory(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none focus:border-brand-400">
                {blogCategories.filter(item => item.id !== 'all').map(item => <option key={item.id} value={item.id}>{t(`blog.category.${item.id}` as TKey)}</option>)}
              </select>
            </label>
          </section>

          {saveError && <p role="alert" className="rounded-lg bg-error-50 px-4 py-3 text-sm font-medium text-error-700">{saveError}</p>}

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">{t('admin.blog.editor.generated')}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div><dt className="text-xs text-gray-500">{t('admin.blog.editor.internal_title')}</dt><dd className="mt-1 font-medium text-gray-800">{generatedTitle || t('admin.blog.editor.first_line')}</dd></div>
              <div><dt className="text-xs text-gray-500">{t('admin.blog.editor.category')}</dt><dd className="mt-1 font-medium text-gray-800">{categoryLabel}</dd></div>
              <div><dt className="text-xs text-gray-500">{t('admin.blog.editor.presentation')}</dt><dd className="mt-1 text-gray-600">{t('admin.blog.editor.social_feed')}</dd></div>
            </dl>
          </section>
        </aside>
      </div>

      {preview && <SocialPreview content={content} category={categoryLabel} images={images} videos={videos} onClose={() => setPreview(false)} />}
    </>
  )
}

function SocialPreview({ content, category, images, videos, onClose }: { content: string; category: string; images: string[]; videos: BlogMediaVideo[]; onClose: () => void }) {
  const { t } = useI18n()
  const media = [
    ...videos.map(item => ({ type: 'video' as const, src: item.src, poster: item.poster })),
    ...images.map(src => ({ type: 'image' as const, src })),
  ]
  const shown = media.slice(0, 4)
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-xl bg-[#110d0b] text-[#f7e4cf] shadow-2xl" onMouseDown={event => event.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-4"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-600 font-display font-bold">J</div><div className="flex-1"><p className="text-sm font-bold">japa.restaurant</p><p className="text-xs text-white/40">{category} · {t('admin.blog.editor.preview')}</p></div><button type="button" onClick={onClose} className="text-2xl text-white/60">×</button></div>
        <div className={`grid aspect-[4/3] gap-px bg-black ${shown.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} ${shown.length > 2 ? 'grid-rows-2' : 'grid-rows-1'}`}>
          {shown.map((item, index) => <div key={item.src} className={`relative min-h-0 overflow-hidden bg-black ${shown.length === 3 && index === 0 ? 'row-span-2' : ''}`}>
            {item.type === 'video' ? <video src={item.src} poster={item.poster} autoPlay={index === 0} muted loop playsInline className="h-full w-full object-cover" /> : <Image src={item.src} alt="" fill sizes="300px" className="object-cover" />}
            {index === shown.length - 1 && media.length > shown.length && <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-bold text-white">+{media.length - shown.length}</span>}
          </div>)}
        </div>
        <p className="whitespace-pre-wrap px-4 py-5 text-sm leading-6 text-white/75"><strong className="mr-2 text-white">japa.restaurant</strong>{content || t('admin.blog.preview.empty')}</p>
      </div>
    </div>
  )
}

