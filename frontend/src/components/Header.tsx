'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/i18n/I18nContext'
import LanguageSelect from './LanguageSelect'
import { ShoppingBagIcon, MenuIcon, XIcon } from './Icons'
import ProfileMenu from './ProfileMenu'
import { STORE_FALLBACK } from '@/config/store'

export default function Header() {
  const { itemCount, toggleCart } = useCart()
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  // Auth-dependent UI chỉ render sau hydration để match SSR. Tránh hydration mismatch
  // khi AuthContext lazy init đọc snapshot trên client (khác SSR null).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const showUser = mounted ? user : null

  useEffect(() => {
    let ticking = false
    let lastScrolled = false
    const handler = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const next = window.scrollY > 40
        if (next !== lastScrolled) {
          lastScrolled = next
          setScrolled(next)
        }
        ticking = false
      })
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const subtitleClass = scrolled ? 'text-parchment/50' : 'text-[var(--storefront-header-muted)]'
  const navLinkClass = scrolled
    ? 'text-parchment/80 hover:text-gold'
    : 'text-[var(--storefront-header-muted)] hover:text-[var(--storefront-header-text)]'
  const mobileIconClass = scrolled ? 'text-parchment' : 'text-[var(--storefront-header-text)]'

  // Dùng anchor tuyệt đối "/#…" thay vì "#…": từ trang khác (vd /orders/lookup)
  // vẫn về trang chủ + cuộn tới section; ở trang chủ trình duyệt chỉ scroll (cùng path).
  const navItems = [
    { href: '/#menu', label: t('header.menu') },
    { href: '/#popular', label: t('header.specialties') },
    { href: '/wagyu', label: 'Wagyu A5' },
    { href: '/#about', label: t('header.about') },
    { href: '/blog', label: ({ vi: 'Blog', de: 'Journal', en: 'Journal', ru: 'Журнал', zh: '博客', ja: 'ジャーナル' } as const)[locale] },
    { href: '/#contact', label: t('header.contact') },
  ]

  return (
    <header
      style={{ willChange: 'background-color, padding' }}
      className={`fixed left-0 right-0 z-40 [transition:background-color_300ms,box-shadow_300ms,padding_300ms,top_300ms] ${
        scrolled
          ? 'top-0 border-b border-gold/20 bg-[linear-gradient(90deg,rgba(24,12,9,0.97),rgba(50,16,11,0.96),rgba(24,12,9,0.97))] shadow-[0_10px_32px_rgba(30,8,5,0.3)] backdrop-blur-xl py-2'
          : 'top-[42px] bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex min-w-0 items-center justify-between gap-2">
        <Link href="/" className="group min-w-0 shrink">
          <div className="leading-none">
            <div className="font-display text-gold text-2xl font-bold tracking-wider group-hover:text-gold-light transition-colors">
              JAPA
            </div>
            <div className={`${subtitleClass} hidden min-[390px]:block truncate text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.3em] uppercase mt-0.5`}>
              Japanese Restaurant · {STORE_FALLBACK.city}
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-4 xl:gap-8">
          {navItems.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`${navLinkClass} transition-colors text-sm font-medium tracking-wide relative group`}
            >
              {label}
              <span className="absolute -bottom-1 left-0 right-0 h-px bg-gold scale-x-0 group-hover:scale-x-100 transition-transform" />
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:gap-3">
          <LanguageSelect compact className={`hidden rounded-full border sm:inline-flex ${
              scrolled
                ? 'border-gold/30 text-parchment/80 hover:text-gold hover:border-gold/60'
                : 'border-[var(--storefront-header-border)] text-[var(--storefront-header-muted)] hover:text-[var(--storefront-header-text)] hover:border-gold/60'
            }`} />

          {showUser ? (
            /* Logged in → profile menu (Orders + Cart đã gom vào dropdown, ẩn khỏi nav) */
            <ProfileMenu variant={scrolled ? 'dark' : 'light'} />
          ) : (
            <>
              {/* Anonymous — Cart: chỉ icon */}
              <button
                onClick={toggleCart}
                aria-label={t('header.cart_aria')}
                title={t('header.cart')}
                className="relative inline-flex items-center justify-center w-10 h-10 bg-gold hover:bg-gold-light text-wood-dark rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <ShoppingBagIcon className="w-[18px] h-[18px]" />
                {itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-amber text-white text-[11px] min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-bold ring-2 ring-wood-dark">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Track order (guest lookup) — icon + chữ để khách biết là tra cứu đơn */}
              <Link
                href="/orders/lookup"
                aria-label={t('header.track_order')}
                title={t('header.track_order')}
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${
                  scrolled
                    ? 'border-gold/30 text-parchment/80 hover:text-gold hover:border-gold/60'
                    : 'border-[var(--storefront-header-border)] text-[var(--storefront-header-muted)] hover:text-[var(--storefront-header-text)] hover:border-gold/60'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                <span className="text-sm font-medium">{t('header.track_order')}</span>
              </Link>

              {/* Sign in — icon only */}
              <Link
                href="/auth/login"
                aria-label={t('header.signin')}
                title={t('header.signin')}
                className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${
                  scrolled
                    ? 'text-parchment/85 hover:text-gold hover:bg-gold/10'
                    : 'text-[var(--storefront-header-muted)] hover:text-[var(--storefront-header-text)] hover:bg-gold/10'
                }`}
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
              </Link>
            </>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className={`lg:hidden p-1 ${mobileIconClass}`}
            aria-label={t('header.menu_aria')}
          >
            {mobileOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto bg-wood-dark border-t border-gold/20 px-4 py-4">
          {navItems.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="block text-parchment/80 hover:text-gold py-3 border-b border-gold/10 transition-colors"
            >
              {label}
            </a>
          ))}

          {/* Mobile — giữ Orders + signin/profile tuỳ state */}
          {showUser ? (
            <>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-parchment/80 hover:text-gold py-3 border-b border-gold/10 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11V6a3 3 0 0 1 6 0v5" />
                  <path d="M5 9h14l-1 11H6L5 9z" />
                </svg>
                {t('header.orders')}
              </Link>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-parchment/80 hover:text-gold py-3 border-b border-gold/10 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                {t('header.profile.account')}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/orders/lookup"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-parchment/80 hover:text-gold py-3 border-b border-gold/10 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                {t('header.track_order')}
              </Link>
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-parchment/80 hover:text-gold py-3 border-b border-gold/10 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                {t('header.signin')}
              </Link>
            </>
          )}

          <LanguageSelect className="mt-4 rounded-full border border-gold/30 text-parchment/80 hover:border-gold/60 hover:text-gold" />
        </div>
      )}
    </header>
  )
}
