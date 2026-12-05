'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/i18n/I18nContext'
import { STORE_FALLBACK, telHref } from '@/config/store'
import LanguageSelect from './LanguageSelect'
import ProfileMenu from './ProfileMenu'
import WagyuText from './WagyuText'
import { MenuIcon, ShoppingBagIcon, XIcon } from './Icons'

export default function Header() {
  const pathname = usePathname()
  const { itemCount, toggleCart } = useCart()
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const immersive = pathname === '/' || pathname === '/gioi-thieu'

  useEffect(() => setMounted(true), [])
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  useEffect(() => setMobileOpen(false), [pathname])

  const showUser = mounted ? user : null
  const blogLabel = ({ vi: 'Ưu đãi & Tin tức', de: 'Journal', en: 'Journal', ru: 'Журнал', zh: '博客', ja: 'ジャーナル' } as const)[locale]
  const navItems = [
    { href: '/', label: ({ vi: 'Trang chủ', de: 'Startseite', en: 'Home', ru: 'Главная', zh: '首页', ja: 'ホーム' } as const)[locale] },
    { href: '/gioi-thieu', label: t('header.about') },
    { href: '/menu', label: t('header.menu') },
    { href: '/#signature', label: t('header.specialties') },
    { href: '/wagyu', label: 'Wagyu A5' },
    { href: '/#contact', label: t('header.contact') },
    { href: '/blog', label: blogLabel },
  ]

  return (
    <header className={`yen-surface fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-white/10 bg-[#0a0a0a]/95 shadow-[0_10px_30px_rgba(0,0,0,.28)] backdrop-blur-md' : `${immersive ? 'bg-black/10 backdrop-blur-[1px]' : 'bg-black/38 backdrop-blur-[2px]'}`}`}>
      <div className={`mx-auto flex max-w-[1440px] items-center px-4 transition-all duration-300 sm:px-7 lg:px-10 ${scrolled ? 'h-[70px]' : 'h-[78px]'}`}>
        <Link href="/" className="flex min-w-0 shrink-0 items-center" aria-label="JAPA Restaurant - Trang chủ">
          <Image
            src="/brand/japa-nav-logo-v2.png"
            alt="JAPA Restaurant"
            width={854}
            height={450}
            priority
            className="h-[66px] w-auto object-contain sm:h-[70px]"
          />
        </Link>

        <nav className="mx-auto hidden items-center gap-5 xl:flex 2xl:gap-7" aria-label="Điều hướng chính">
          {navItems.map(item => {
            const active = item.href === '/' ? pathname === '/' : pathname === item.href
            return (
              <Link key={item.href} href={item.href} className={`group relative whitespace-nowrap py-2 text-[12px] font-medium tracking-[0.025em] transition-colors ${active ? 'text-[#ee242d]' : 'text-white/82 hover:text-white'}`}>
                <WagyuText text={item.label} />
                <span className={`absolute inset-x-0 -bottom-1 h-px origin-left bg-[#ee242d] transition-transform ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:ml-0">
          <div className="hidden sm:block">
            <LanguageSelect compact className="border-0 bg-transparent text-white/82 hover:text-white" />
          </div>
          <button type="button" onClick={toggleCart} aria-label={t('header.cart_aria')} className="relative flex h-11 w-11 items-center justify-center text-white transition-colors hover:text-[#e33a31]">
            <ShoppingBagIcon className="h-[19px] w-[19px]" />
            {itemCount > 0 && <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e33a31] px-1 text-[10px] font-bold text-white">{itemCount}</span>}
          </button>
          {mounted && !showUser && (
            <Link href="/auth/login" className="hidden min-h-10 items-center whitespace-nowrap border border-white/25 px-4 text-[12px] font-semibold text-white transition hover:border-[#e3262e] hover:bg-[#e3262e] sm:inline-flex">
              {t('header.signin')}
            </Link>
          )}
          {showUser && <div className="hidden sm:block"><ProfileMenu variant="dark" /></div>}
          <a href={telHref(STORE_FALLBACK.phone)} className="hidden min-h-11 items-center bg-[#e3262e] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c91f27] lg:inline-flex">
            {({ vi: 'Đặt bàn ngay', de: 'Reservieren', en: 'Book a table', ru: 'Забронировать', zh: '立即订位', ja: '予約する' } as const)[locale]}
          </a>
          <button type="button" onClick={() => setMobileOpen(value => !value)} className="flex h-11 w-10 shrink-0 items-center justify-center text-white xl:hidden" aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={t('header.menu_aria')}>
            {mobileOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="border-t border-white/10 bg-[#0a0a0a] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 xl:hidden">
          <nav className="mx-auto max-w-2xl" aria-label="Điều hướng di động">
            {navItems.map(item => <Link key={item.href} href={item.href} className="flex min-h-12 items-center justify-between gap-4 border-b border-white/10 text-sm text-white/82"><span className="min-w-0"><WagyuText text={item.label} /></span><span className="shrink-0 text-[#e33a31]">→</span></Link>)}
            {!showUser && <Link href="/auth/login" className="flex min-h-12 items-center border-b border-white/10 text-sm text-white/82">{t('header.signin')}</Link>}
            <Link href="/orders/lookup" className="flex min-h-12 items-center border-b border-white/10 text-sm text-white/82">{t('header.track_order')}</Link>
            <div className="mt-4 flex items-center gap-3">
              <LanguageSelect className="min-h-12 flex-1 border border-white/15 px-4 text-white" />
              <a href={telHref(STORE_FALLBACK.phone)} className="flex min-h-12 flex-1 items-center justify-center bg-[#e3262e] px-4 text-sm font-semibold text-white">Đặt bàn ngay</a>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
