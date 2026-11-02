'use client'

import Image from 'next/image'
import { useI18n } from '@/i18n/I18nContext'
import { STORE_FALLBACK, telHref } from '@/config/store'
import { ArrowRightIcon, MapPinIcon, PhoneIcon } from './Icons'

export default function Hero() {
  const { t, locale } = useI18n()

  return (
    <section className="home-hero japa-bg-hero relative min-h-[calc(100svh-42px)] overflow-hidden pb-8 pt-24 text-white sm:pb-12 sm:pt-28">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="home-hero__frame menu-frame-shadow relative border-[3px] border-white/25 bg-[#0b0b0b] p-4 min-[390px]:p-5 sm:border-4 sm:p-9">
          <div className="pointer-events-none absolute inset-2 border border-gold/30" />

          {[
            'top-1 left-1',
            'top-1 right-1 rotate-90',
            'bottom-1 left-1 -rotate-90',
            'bottom-1 right-1 rotate-180',
          ].map((position) => (
            <svg
              key={position}
              className={`pointer-events-none absolute ${position} h-8 w-8 text-gold`}
              viewBox="0 0 32 32"
              fill="currentColor"
              aria-hidden
            >
              <path d="M2 2 h12 v2 h-10 v10 h-2 z M2 6 l4 0 l0 -4" />
            </svg>
          ))}

          <div className="home-hero__grid relative grid min-w-0 items-center gap-7 sm:gap-9 lg:grid-cols-[1.04fr_0.88fr] lg:gap-12">
            <div className="home-hero__copy min-w-0 px-1 py-2 text-center sm:px-4 sm:py-3 lg:px-7 lg:text-left">
              <div className="home-hero__eyebrow mb-4 flex items-center justify-center gap-3 sm:mb-6 sm:gap-4 lg:justify-start">
                <span className="text-xs font-semibold uppercase tracking-[0.34em] text-[#c83228]">
                  {locale === 'vi' ? (
                    <>Văn hóa ẩm thực Nhật Bản</>
                  ) : t('hero.menu_label')}
                </span>
                <span className="h-px w-12 bg-[#c83228]/55" />
                <span className="text-sm tracking-[0.28em] text-white/50">日本料理</span>
              </div>

              <h1 className="leading-none">
                <span className="home-hero__title-main block font-display text-5xl min-[390px]:text-6xl font-semibold tracking-[-0.055em] text-parchment sm:text-8xl lg:text-[8rem]">
                  JAPA
                </span>
                <span className="home-hero__title-sub mt-4 block text-sm font-bold uppercase tracking-[0.5em] text-[#c83228] sm:mt-5 sm:text-base lg:mt-6">
                  Restaurant
                </span>
              </h1>

              <div className="home-hero__divider my-5 sm:my-7 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent lg:from-gold/55 lg:via-gold/20" />

              <p className="home-hero__tagline font-display text-xl leading-snug text-parchment sm:text-3xl">
                {t('hero.tagline')}
              </p>
              <p className="home-hero__welcome mx-auto mt-3 max-w-xl text-sm leading-6 text-parchment/60 sm:text-base lg:mx-0">
                {t('hero.welcome')}
              </p>

              <div className="home-hero__actions mt-6 flex flex-col justify-center gap-3 sm:mt-8 sm:flex-row lg:justify-start">
                <a
                  href="#menu"
                  className="group inline-flex items-center justify-center gap-2 rounded-md bg-amber px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-red-600 active:scale-[0.98]"
                >
                  {t('hero.cta_menu')}
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href={telHref(STORE_FALLBACK.phone)}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-gold/45 bg-gold/10 px-7 py-3.5 text-sm font-semibold text-gold transition hover:border-gold hover:bg-gold/20 active:scale-[0.98]"
                >
                  <PhoneIcon className="h-4 w-4" />
                  {t('hero.cta_reserve')}
                </a>
              </div>
            </div>

            <div className="home-hero__cover-panel relative mx-auto w-full max-w-[322px] overflow-hidden border border-gold/30 bg-black sm:max-w-[407px]">
              <div className="home-hero__cover relative aspect-[707/1000] w-full overflow-hidden bg-black shadow-2xl">
                <Image
                  src="/japa-menu-cover.jpg?v=restaurant-red"
                  alt="JAPA Restaurant menu cover"
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 90vw, 405px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="home-hero__details relative mt-5 flex flex-col items-center justify-center gap-3 border-t border-gold/20 pt-4 text-center text-xs text-parchment/55 sm:mt-7 sm:flex-row sm:gap-8 sm:pt-5 lg:justify-end">
            <span className="inline-flex min-w-0 items-center justify-center gap-2">
              <MapPinIcon className="h-4 w-4 text-gold" />
              {STORE_FALLBACK.address.fullLine}
            </span>
            <a href={telHref(STORE_FALLBACK.phone)} className="inline-flex items-center gap-2 transition hover:text-gold">
              <PhoneIcon className="h-4 w-4 text-gold" />
              {STORE_FALLBACK.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
