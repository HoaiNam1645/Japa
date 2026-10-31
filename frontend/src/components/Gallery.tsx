'use client'

import Image from 'next/image'
import { useI18n } from '@/i18n/I18nContext'

export default function Gallery() {
  const { t } = useI18n()

  return (
    <section
      id="about"
      className="relative overflow-hidden py-12 text-white sm:py-16 lg:py-24"
      style={{
        backgroundColor: '#260d0b',
        backgroundImage: 'radial-gradient(ellipse 68% 32% at 88% 18%, rgba(200,50,40,.16), transparent 72%), linear-gradient(90deg, #220c0b 0%, #3a100d 50%, #220c0b 100%)',
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: 'radial-gradient(circle at 85% 20%, rgba(200,50,40,.16), transparent 34%)' }} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="absolute -left-3 -top-3 h-24 w-24 border-l border-t border-[#c83228]/70 sm:-left-5 sm:-top-5" />
            <div className="relative overflow-hidden rounded-sm bg-black shadow-2xl" style={{ aspectRatio: '4 / 3' }}>
              <Image
                src="/about/japa-restaurant-full.webp"
                alt={t('gallery.alt')}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7">
                <span className="text-xs font-semibold uppercase tracking-widest text-white">JAPA · DA NANG</span>
              </div>
            </div>
          </div>

          <div className="lg:py-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#c83228]" />
              <span className="text-xs font-semibold uppercase tracking-widest text-white/75">{t('gallery.eyebrow')}</span>
            </div>

            <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {t('gallery.title_pre')}{' '}
              <span className="italic text-[#c83228]">{t('gallery.title_accent')}</span>
            </h2>

            <div className="mt-7 space-y-5 text-sm leading-7 text-white/68 sm:text-base lg:leading-8">
              <p>{t('gallery.story_p1')}</p>
              <p>{t('gallery.story_p2')}</p>
            </div>

            <p className="mt-7 border-l-2 border-[#c83228] pl-4 font-display text-lg italic leading-7 text-white/90">
              {t('gallery.story_closing')}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#menu" className="inline-flex min-h-12 items-center justify-center bg-[#c83228] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#a9251e]">
                {t('header.menu')}
              </a>
              <a href="#contact" className="inline-flex min-h-12 items-center justify-center border border-[#c83228]/60 px-6 text-sm font-semibold text-white transition-colors hover:border-[#c83228] hover:bg-[#c83228]">
                {t('header.contact')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
