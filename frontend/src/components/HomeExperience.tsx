'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import { useMenuCategories } from '@/lib/menuApi'
import { useStoreSettings } from '@/lib/storeApi'
import { STORE_FALLBACK, mapsUrl, telHref } from '@/config/store'
import { ArrowRightIcon, ClockIcon, MapPinIcon, PhoneIcon } from './Icons'
import WagyuText from './WagyuText'
import { formatStoreHours } from '@/lib/openingHours'

const VALUES = [
  {
    image: '/menu/hero/fish-03.webp',
    aspect: 'aspect-square',
    titleKey: 'xp.home.value1_title', bodyKey: 'xp.home.value1_body',
  },
  {
    image: '/menu/hero/fish-02.webp',
    aspect: 'aspect-[3/2]',
    titleKey: 'xp.home.value2_title', bodyKey: 'xp.home.value2_body',
  },
  {
    image: '/menu/hero/wagyu.webp',
    aspect: 'aspect-[3/2]',
    titleKey: 'xp.home.value3_title', bodyKey: 'xp.home.value3_body',
  },
  {
    image: '/about/japa-restaurant.webp',
    aspect: 'aspect-[3/2]',
    titleKey: 'xp.home.value4_title', bodyKey: 'xp.home.value4_body',
  },
]

const MENU_GROUPS = [
  { image: '/menu/hero/sushi-selection.webp', labelKey: 'xp.home.group1', position: 'object-[46%_center]', isMenuPage: false, imageTone: 'opacity-100', overlay: 'bg-[linear-gradient(180deg,transparent_52%,rgba(0,0,0,.18)_68%,rgba(0,0,0,.84)_100%)]' },
  { image: '/menu/hero/sashimi-selection.webp', labelKey: 'xp.home.group2', position: 'object-center', isMenuPage: false, imageTone: undefined, overlay: undefined },
  { image: '/menu/hero/wagyu-full-v2.webp', labelKey: 'xp.home.group3', position: 'object-[58%_center]', isMenuPage: false, imageTone: undefined, overlay: undefined },
]

export default function HomeExperience() {
  const { t, locale } = useI18n()
  const categories = useMenuCategories()
  const { store } = useStoreSettings()
  const address = store?.address ?? STORE_FALLBACK.address.fullLine
  const phone = store?.hotline ?? STORE_FALLBACK.phone
  const dishCount = categories.reduce((total, category) => total + category.items.length, 0)
  const [backgroundVideoEnabled, setBackgroundVideoEnabled] = useState(false)
  const openingHours = formatStoreHours(store?.openHours, locale)

  useEffect(() => {
    const inAppBrowser = /Zalo|FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(navigator.userAgent)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setBackgroundVideoEnabled(!inAppBrowser && !reduceMotion)
  }, [])

  return (
    <main className="yen-surface bg-[#111] text-white">
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
        <Image
          src="/home/japa-entrance-hero.jpg"
          alt=""
          fill
          priority
          aria-hidden="true"
          sizes="100vw"
          className="scale-110 object-cover opacity-55 blur-2xl"
        />
        <Image
          src="/home/japa-entrance-hero.jpg"
          alt="Lối vào JAPA Japanese Restaurant tại Đà Nẵng"
          fill
          priority
          sizes="100vw"
          className="object-contain object-[center_78px] sm:object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.22)_0%,rgba(0,0,0,.04)_44%,rgba(0,0,0,.18)_64%,transparent_69%)] sm:bg-[linear-gradient(180deg,rgba(0,0,0,.30)_0%,rgba(0,0,0,.08)_42%,rgba(0,0,0,.54)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 top-[calc(78px+102.42vw)] bg-[linear-gradient(180deg,#4e3320_0%,#3b2417_22%,#2b180f_58%,#211109_100%)] sm:hidden" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(0,0,0,.24),transparent_28%,transparent_72%,rgba(0,0,0,.24))] sm:block" />

        <div className="yen-hero-reveal absolute inset-x-0 bottom-[86px] z-10 mx-auto w-full max-w-4xl px-5 text-center sm:relative sm:inset-auto sm:bottom-auto sm:px-8 sm:pt-24">
          <h1 className="sr-only">JAPA Japanese Restaurant · Da Nang</h1>
          <p className="yen-display mx-auto max-w-2xl text-[clamp(1.05rem,2vw,1.55rem)] leading-snug text-white">{t('hero.tagline')}</p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:mt-7 sm:flex-row">
            <a href={telHref(phone)} className="inline-flex min-h-12 min-w-40 items-center justify-center bg-[#e31c25] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#c81720]">
              {({ vi: 'Đặt bàn ngay', de: 'Jetzt reservieren', en: 'Book a table', ru: 'Забронировать', zh: '立即订位', ja: '今すぐ予約' } as const)[locale]}
            </a>
            <Link href="/menu" className="inline-flex min-h-12 min-w-40 items-center justify-center border border-white/70 px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-black">
              {t('hero.cta_menu')}
            </Link>
          </div>
        </div>

        <a href="#story" aria-label="Cuộn xuống" className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-white/70 sm:bottom-6 sm:gap-2 sm:text-[11px]">
          <span>{t('xp.common.explore')}</span><span className="h-7 w-px bg-white/60" />
        </a>
      </section>

      <section id="story" className="bg-[#151515]">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="flex items-center px-5 py-16 sm:px-10 sm:py-20 lg:px-14 xl:px-20">
            <div className="max-w-xl">
              <p className="yen-kicker">{t('xp.home.story_eyebrow')}</p>
              <h2 className="yen-display mt-4 text-[clamp(2rem,4vw,3.3rem)] leading-[1.08] text-white">{t('xp.home.story_title')}</h2>
              <p className="mt-6 text-[15px] leading-7 text-white/92">{t('xp.home.story_body')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/gioi-thieu" className="inline-flex min-h-12 items-center bg-[#e31c25] px-6 text-sm font-semibold text-white">{t('xp.home.about_cta')}</Link>
                <Link href="/menu" className="inline-flex min-h-12 items-center border border-white/35 px-6 text-sm font-semibold text-white">{t('xp.common.view_menu')}</Link>
              </div>
            </div>
          </div>
          <div className="relative min-h-[360px] sm:min-h-[520px] lg:min-h-[610px]">
            {backgroundVideoEnabled ? (
              <video
                aria-hidden="true"
                autoPlay
                controls={false}
                disablePictureInPicture
                disableRemotePlayback
                loop
                muted
                playsInline
                preload="metadata"
                poster="/about/japa-restaurant-full.webp"
                tabIndex={-1}
                className="japa-background-video pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
              >
                <source src="/videos/japa-story.mp4" type="video/mp4" />
              </video>
            ) : (
              <Image src="/about/japa-restaurant-full.webp" alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" aria-hidden="true" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#151515]/20 to-transparent lg:from-[#151515]/35" />
          </div>
        </div>
      </section>

      <section className="bg-[#0f0f0f] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="mx-auto mb-10 max-w-4xl text-center sm:mb-12">
            <p className="yen-kicker">{t('xp.home.values_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-balance text-[clamp(2rem,4vw,3.15rem)] leading-tight text-white">{t('xp.home.values_title')}</h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-white/86">{t('xp.home.values_body')}</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {VALUES.map(value => (
              <article key={value.titleKey} className="group">
                <div className={`relative ${value.aspect} overflow-hidden bg-[#161616]`}>
                  <Image src={value.image} alt={t(value.titleKey)} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/38 via-transparent to-transparent" />
                </div>
                <h3 className="yen-display mt-5 text-xl text-white"><WagyuText text={t(value.titleKey)} /></h3>
                <p className="mt-2 text-sm leading-6 text-white/86"><WagyuText text={t(value.bodyKey)} /></p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="signature" className="bg-[#151515] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10 text-center">
            <p className="yen-kicker">{t('xp.home.menu_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-[clamp(2rem,4vw,3.15rem)] text-white">{t('xp.home.menu_title')}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/86">{dishCount > 0 ? `${dishCount} ${t('xp.common.menu_count')}` : t('xp.common.many_choices')} {t('xp.home.menu_body')}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 md:gap-5">
            {MENU_GROUPS.map(group => (
              <Link key={group.labelKey} href="/menu" className={`group relative overflow-hidden bg-black ${group.isMenuPage ? 'min-h-[390px] sm:min-h-[470px] lg:min-h-[500px]' : 'aspect-[3/2]'}`}>
                <Image
                  src={group.image}
                  alt={t(group.labelKey)}
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className={`${group.isMenuPage ? 'object-contain p-3 sm:p-5' : 'object-cover'} ${group.position} ${group.imageTone ?? 'opacity-75'} transition duration-700 group-hover:scale-[1.025] group-hover:opacity-100`}
                />
                <div className={`absolute inset-0 ${group.overlay ?? 'bg-[linear-gradient(180deg,rgba(0,0,0,.02)_45%,rgba(0,0,0,.88)_100%)]'}`} />
                <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-14 text-center sm:px-7 sm:pb-6">
                  <h3 className="yen-display text-xl text-white sm:text-2xl"><WagyuText text={t(group.labelKey)} /></h3>
                  <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{t('xp.common.view_menu')} <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-[#0f0f0f] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="yen-kicker">JAPA Restaurant · Da Nang</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4vw,3.5rem)] leading-tight text-white">{t('xp.home.meet_title')}</h2>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-white/88">{t('xp.home.meet_body')}</p>

            <div className="mt-8 border-y border-white/12 py-2 text-left">
              <a href={mapsUrl(address)} target="_blank" rel="noreferrer" className="flex gap-4 border-b border-white/10 py-5 text-sm text-white/72 hover:text-white"><MapPinIcon className="h-5 w-5 shrink-0 text-[#ee242d]" /><span>{address}</span></a>
              <a href={telHref(phone)} className="flex gap-4 border-b border-white/10 py-5 text-sm text-white/72 hover:text-white"><PhoneIcon className="h-5 w-5 shrink-0 text-[#ee242d]" /><span>{phone}</span></a>
              <div className="flex gap-4 py-5 text-sm text-white/78"><ClockIcon className="h-5 w-5 shrink-0 text-[#ee242d]" /><span className="space-y-1">{openingHours.length > 0 ? openingHours.map(line => <span key={line} className="block">{line}</span>) : <span>—</span>}</span></div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={telHref(phone)} className="inline-flex min-h-12 items-center bg-[#e31c25] px-7 text-sm font-semibold text-white">{t('xp.common.book_now')}</a>
              <a href={mapsUrl(address)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center border border-white/35 px-7 text-sm font-semibold text-white">{t('xp.common.view_map')}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#151515] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-[1220px] gap-10 border-y border-white/10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-20 lg:py-16">
          <div>
            <p className="yen-kicker">{t('xp.home.reserve_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4.5vw,4rem)] leading-tight text-white">{t('xp.home.reserve_title')}</h2>
            <p className="mt-5 max-w-2xl text-pretty text-sm leading-7 text-white/88">{t('xp.home.reserve_body')}</p>
          </div>
          <div className="bg-[#101010] p-7 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">{t('xp.home.hotline')}</p>
            <a href={telHref(phone)} className="yen-display mt-4 block text-3xl text-white sm:text-4xl">{phone}</a>
            <p className="mt-4 space-y-1 text-sm leading-6 text-white/84">{openingHours.length > 0 ? openingHours.map(line => <span key={line} className="block">{line}</span>) : <span>—</span>}</p>
            <a href={telHref(phone)} className="mt-7 inline-flex min-h-12 w-full items-center justify-center bg-[#e31c25] px-7 text-sm font-bold text-white sm:w-auto">{t('xp.common.book_now')}</a>
          </div>
        </div>
      </section>
    </main>
  )
}
