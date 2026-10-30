'use client'

import { useState } from 'react'

export default function BlogArticleActions({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  const share = (network: 'facebook' | 'x') => {
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(title)
    const href = network === 'facebook'
      ? `https://www.facebook.com/sharer/sharer.php?u=${url}`
      : `https://twitter.com/intent/tweet?url=${url}&text=${text}`
    window.open(href, '_blank', 'noopener,noreferrer,width=720,height=560')
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => share('facebook')} className="inline-flex h-10 items-center gap-2 rounded-full border border-gold/20 px-4 text-xs font-bold text-parchment/65 transition hover:border-gold/55 hover:text-gold">
        Facebook
      </button>
      <button type="button" onClick={() => share('x')} className="inline-flex h-10 items-center gap-2 rounded-full border border-gold/20 px-4 text-xs font-bold text-parchment/65 transition hover:border-gold/55 hover:text-gold">
        X
      </button>
      <button type="button" onClick={copyLink} className="inline-flex h-10 items-center gap-2 rounded-full border border-gold/20 px-4 text-xs font-bold text-parchment/65 transition hover:border-gold/55 hover:text-gold">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
        {copied ? 'Kopiert' : 'Link kopieren'}
      </button>
    </div>
  )
}
