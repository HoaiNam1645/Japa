'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import { useStoreSettings } from '@/lib/storeApi'
import { STORE_FALLBACK, mapsUrl, telHref } from '@/config/store'
import { MapPinIcon, PhoneIcon } from './Icons'
import WagyuText from './WagyuText'

const STORY = [
  {
    titleKey: 'xp.about.ingredient_title', bodyKey: 'xp.about.ingredient_body',
    image: '/menu/hero/fish-02.webp',
  },
  {
    titleKey: 'xp.about.kitchen_title', bodyKey: 'xp.about.kitchen_body',
    image: '/menu/hero/wagyu-full-v2.webp',
  },
  {
    titleKey: 'xp.about.table_title', bodyKey: 'xp.about.table_body',
    image: '/about/japa-restaurant.webp',
  },
]

const MENU_GROUPS = [
  { image: '/menu/hero/sushi-selection.webp', labelKey: 'xp.home.group1', position: 'object-[46%_center]', imageTone: 'opacity-100', overlay: 'bg-[linear-gradient(180deg,transparent_52%,rgba(0,0,0,.18)_68%,rgba(0,0,0,.84)_100%)]' },
  { image: '/menu/hero/sashimi-selection.webp', labelKey: 'xp.home.group2', position: 'object-center', imageTone: 'opacity-75', overlay: 'bg-[linear-gradient(180deg,rgba(0,0,0,.02)_45%,rgba(0,0,0,.88)_100%)]' },
  { image: '/menu/hero/wagyu-full-v2.webp', labelKey: 'xp.home.group3', position: 'object-[58%_center]', imageTone: 'opacity-75', overlay: 'bg-[linear-gradient(180deg,rgba(0,0,0,.02)_45%,rgba(0,0,0,.88)_100%)]' },
]

const GALLERY = [
  { image: '/about/japa-memorable-01.webp', width: 1600, height: 2134 },
  { image: '/about/japa-memorable-02.webp', width: 2200, height: 1650 },
  { image: '/about/japa-memorable-03.webp', width: 2200, height: 1650 },
  { image: '/about/japa-memorable-04.webp', width: 2200, height: 1650 },
  { image: '/about/japa-memorable-05.webp', width: 1600, height: 2134 },
]

export default function AboutExperience() {
  const { t } = useI18n()
  const { store } = useStoreSettings()
  const address = store?.address ?? STORE_FALLBACK.address.fullLine
  const phone = store?.hotline ?? STORE_FALLBACK.phone
  const [backgroundVideoEnabled, setBackgroundVideoEnabled] = useState(false)

  useEffect(() => {
    const inAppBrowser = /Zalo|FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(navigator.userAgent)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setBackgroundVideoEnabled(!inAppBrowser && !reduceMotion)
  }, [])

  return (
    <main className="yen-surface bg-[#111] text-white">
      <section className="relative flex min-h-[72svh] items-center justify-center overflow-hidden pt-20 text-center sm:min-h-[78svh]">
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
            preload="auto"
            poster="/about/japa-restaurant-full.webp"
            tabIndex={-1}
            className="japa-background-video pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
          >
            <source src="/videos/japa-about-hero.mp4" type="video/mp4" />
          </video>
        ) : (
          <Image src="/about/japa-restaurant-full.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" aria-hidden="true" />
        )}
        <div className="absolute inset-0 bg-black/65" />
        <div className="yen-hero-reveal relative z-10 mx-auto max-w-5xl px-5 py-24 sm:px-8">
          <p className="yen-kicker">{t('xp.about.hero_eyebrow')}</p>
          <h1 className="yen-display mx-auto mt-5 max-w-4xl text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.04] text-white">{t('xp.about.hero_title')}</h1>
          <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-white/78 sm:text-base">{t('xp.about.hero_body')}</p>
        </div>
      </section>

      <section className="bg-[#151515] px-5 pb-8 pt-16 sm:px-8 sm:pb-10 sm:pt-24">
        <div className="mx-auto max-w-[1180px]">
          <header className="mx-auto max-w-3xl text-center">
            <p className="yen-kicker">{t('xp.about.story_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4.5vw,4rem)] leading-tight">{t('xp.about.story_title')}</h2>
            <p className="mt-4 text-sm leading-7 text-white/86">{t('xp.about.story_body')}</p>
          </header>
        </div>
      </section>

      <section className="bg-[#151515] px-5 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="space-y-14 sm:space-y-20">
            {STORY.map((item, index) => (
              <article key={item.titleKey} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
                <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                  <h3 className="yen-display text-3xl uppercase sm:text-4xl"><WagyuText text={t(item.titleKey)} /></h3>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-white/88 sm:text-[15px]"><WagyuText text={t(item.bodyKey)} /></p>
                </div>
                <div className={`relative aspect-[4/3] overflow-hidden ${index % 2 === 1 ? 'md:order-1' : ''}`}>
                  <Image src={item.image} alt={t(item.titleKey)} fill sizes="(max-width:768px) 100vw, 50vw" className={`object-cover ${index === 1 ? 'object-[58%_center]' : 'object-center'}`} />
                  <div className="absolute inset-0 bg-black/10" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#101010] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1320px]">
          <header className="mx-auto max-w-3xl text-center">
            <p className="yen-kicker">{t('xp.home.menu_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4.5vw,4rem)]">{t('xp.about.menu_title')}</h2>
            <p className="mt-4 text-sm leading-7 text-white/86"><WagyuText text={t('xp.about.menu_body')} /></p>
          </header>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {MENU_GROUPS.map(group => (
              <Link key={group.labelKey} href="/menu" className="group relative aspect-[3/2] overflow-hidden bg-black">
                <Image src={group.image} alt={t(group.labelKey)} fill sizes="(max-width:768px) 100vw, 33vw" className={`object-cover ${group.position} ${group.imageTone} transition duration-700 group-hover:scale-[1.025] group-hover:opacity-100`} />
                <div className={`absolute inset-0 ${group.overlay}`} />
                <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-14 text-center sm:px-7 sm:pb-6">
                  <h3 className="yen-display text-xl sm:text-2xl"><WagyuText text={t(group.labelKey)} /></h3>
                  <span className="mt-3 inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{t('xp.common.view_menu')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#151515] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-[1220px] gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src="/about/japa-dining-room.webp" alt="Không gian dùng bữa tại JAPA Đà Nẵng" fill sizes="(max-width:1024px) 100vw, 52vw" className="object-cover object-center" />
          </div>
          <div>
            <p className="yen-kicker">JAPA Restaurant · Da Nang</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4.5vw,4rem)] leading-tight">{t('xp.about.meet_title')}</h2>
            <p className="mt-5 text-sm leading-7 text-white/88">{t('xp.about.meet_body')}</p>
            <div className="mt-8 border-y border-white/12">
              <a href={mapsUrl(address)} target="_blank" rel="noreferrer" className="flex gap-4 border-b border-white/10 py-5 text-sm text-white/72 hover:text-white"><MapPinIcon className="h-5 w-5 shrink-0 text-[#ff3b43]" /><span>{address}</span></a>
              <a href={telHref(phone)} className="flex gap-4 py-5 text-sm text-white/72 hover:text-white"><PhoneIcon className="h-5 w-5 shrink-0 text-[#ff3b43]" /><span>{phone}</span></a>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={telHref(phone)} className="inline-flex min-h-12 items-center bg-[#e31c25] px-7 text-sm font-bold text-white">{t('xp.common.book_now')}</a>
              <a href={mapsUrl(address)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center border border-white/35 px-7 text-sm font-bold text-white">{t('xp.common.view_map')}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#101010] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1180px] text-center">
          <p className="yen-kicker">{t('xp.about.experience_eyebrow')}</p>
          <h2 className="yen-display mx-auto mt-4 max-w-4xl text-[clamp(2.2rem,4.5vw,4rem)] leading-tight">{t('xp.about.experience_title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/86">{t('xp.about.experience_body')}</p>
          <div className="mt-12 grid border-y border-white/10 sm:grid-cols-3">
            {[
              ['xp.about.ingredient_title', 'xp.about.pillar1_body'],
              ['xp.about.pillar2_title', 'xp.about.pillar2_body'],
              ['xp.about.pillar3_title', 'xp.about.pillar3_body'],
            ].map((item, index) => (
              <article key={item[0]} className={`px-6 py-9 ${index > 0 ? 'border-t border-white/10 sm:border-l sm:border-t-0' : ''}`}>
                <h3 className="yen-display text-2xl">{t(item[0])}</h3>
                <p className="mt-4 text-sm leading-6 text-white/86">{t(item[1])}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#151515] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1320px]">
          <header className="mx-auto max-w-3xl text-center">
            <p className="yen-kicker">{t('xp.about.gallery_eyebrow')}</p>
            <h2 className="yen-display mt-4 text-[clamp(2.2rem,4.5vw,4rem)]">{t('xp.about.gallery_title')}</h2>
            <p className="mt-4 text-sm leading-7 text-white/86">{t('xp.about.gallery_body')}</p>
          </header>
          <div className="mt-10 columns-1 gap-4 sm:columns-2">
            {GALLERY.map((item, index) => (
              <div key={`${item.image}-${index}`} className="relative mb-4 break-inside-avoid overflow-hidden">
                <Image src={item.image} alt="Những khoảnh khắc tại JAPA Restaurant" width={item.width} height={item.height} sizes="(max-width:640px) 100vw, 50vw" className="h-auto w-full" />
                <div className="pointer-events-none absolute inset-0 bg-black/[.04]" />
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  )
}
