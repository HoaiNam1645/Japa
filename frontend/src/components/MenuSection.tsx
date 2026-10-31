'use client'

import { useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useMenuCategories } from '@/lib/menuApi'
import { useI18n } from '@/i18n/I18nContext'
import MenuCategoryPresentation from './MenuCategoryPresentation'

const ALL_CATEGORIES = '__all__'
const ITEMS_PER_PAGE = 9
const MENU_MAHOGANY = '#7a261f'
const MENU_MAHOGANY_DEEP = '#4a1610'
const GROUPED_HERO_IMAGES = [
  '/menu/hero/fish-01.webp',
  '/menu/hero/fish-02.webp',
  '/menu/hero/fish-03.webp',
]

const CATEGORY_ICON_PATHS = [
  'M4 12h16M6 12a6 6 0 0 0 12 0M8 8c1-2 2-3 4-4 2 1 3 2 4 4',
  'M4 16c3-6 6-9 9-11 1 4 3 7 7 9-4 4-9 5-16 2ZM8 18h9',
  'M5 8c4-3 10-3 14 0v8c-4 3-10 3-14 0V8Zm0 4c4 3 10 3 14 0',
  'M4 9h16v8H4V9Zm3-3h10l3 3H4l3-3Zm1 7h8',
]

function CategoryIcon({ index = 0 }: { index?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={CATEGORY_ICON_PATHS[index % CATEGORY_ICON_PATHS.length]} />
    </svg>
  )
}

function getCategoryHero(categoryId: string, categoryIndex: number) {
  // Wagyu is a semantic exception; all other categories rotate in stable groups of five.
  if (categoryId === 'japa-pdf-nuong-tai-ban' || /(^|-)wagyu($|-)|(^|-)beef($|-)/.test(categoryId)) {
    return { src: '/menu/hero/wagyu.webp', position: 'center 52%' }
  }

  const groupIndex = Math.max(0, Math.floor(categoryIndex / 5)) % GROUPED_HERO_IMAGES.length
  return {
    src: GROUPED_HERO_IMAGES[groupIndex],
    position: groupIndex === 2 ? 'center 48%' : 'center 54%',
  }
}

export default function MenuSection() {
  const { t, tCategory, locale } = useI18n()
  const menuCategories = useMenuCategories()
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES)
  const [currentPage, setCurrentPage] = useState(1)
  const listTopRef = useRef<HTMLDivElement>(null)

  const preferredCategory = menuCategories.find(category => category.id === 'japa-pdf-combo-sushi')
    ?? menuCategories[0]
  const currentActive = activeCategory === ALL_CATEGORIES
    ? ALL_CATEGORIES
    : menuCategories.some(category => category.id === activeCategory)
      ? activeCategory
      : ALL_CATEGORIES
  const currentCategory = currentActive === ALL_CATEGORIES
    ? null
    : menuCategories.find(category => category.id === currentActive)
  const activeItems = currentActive === ALL_CATEGORIES
    ? menuCategories
        .flatMap(category => category.items)
        .sort((left, right) => Number(Boolean(right.image)) - Number(Boolean(left.image)))
    : currentCategory?.items ?? []
  const pageCount = Math.max(1, Math.ceil(activeItems.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, pageCount)
  const visibleItems = activeItems.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)
  const sectionTitle = currentCategory
    ? tCategory(currentCategory.id, currentCategory.name)
    : t('menu.title')
  const heroCategory = currentCategory ?? preferredCategory
  const heroCategoryIndex = Math.max(0, menuCategories.findIndex(category => category.id === heroCategory?.id))
  const hero = getCategoryHero(heroCategory?.id ?? '', heroCategoryIndex)

  function selectCategory(categoryId: string) {
    setActiveCategory(categoryId)
    setCurrentPage(1)
  }

  function selectPage(page: number) {
    setCurrentPage(Math.max(1, Math.min(pageCount, page)))
    window.requestAnimationFrame(() => {
      const headerOffset = 150
      const top = (listTopRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - headerOffset
      window.scrollTo({ top, behavior: 'smooth' })
    })
  }

  const paginationLabels = {
    previous: ({ vi: 'Trước', de: 'Zurück', en: 'Previous', ru: 'Назад', zh: '上一页', ja: '前へ' } as const)[locale],
    next: ({ vi: 'Sau', de: 'Weiter', en: 'Next', ru: 'Далее', zh: '下一页', ja: '次へ' } as const)[locale],
    page: ({ vi: 'Trang', de: 'Seite', en: 'Page', ru: 'Страница', zh: '页', ja: 'ページ' } as const)[locale],
  }
  const exploreLabel = ({
    vi: 'Khám phá thực đơn',
    de: 'Menü entdecken',
    en: 'Explore the menu',
    ru: 'Открыть меню',
    zh: '探索菜单',
    ja: 'メニューを見る',
  } as const)[locale]
  const paginationItems: Array<number | 'ellipsis-left' | 'ellipsis-right'> = pageCount <= 7
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : safePage <= 4
      ? [1, 2, 3, 4, 5, 'ellipsis-right', pageCount]
      : safePage >= pageCount - 3
        ? [1, 'ellipsis-left', pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount]
        : [1, 'ellipsis-left', safePage - 1, safePage, safePage + 1, 'ellipsis-right', pageCount]

  return (
    <section
      id="menu"
      className="relative overflow-hidden"
      style={{
        '--menu-accent': MENU_MAHOGANY,
        '--menu-accent-deep': MENU_MAHOGANY_DEEP,
        backgroundColor: '#260d0b',
        backgroundImage: 'radial-gradient(ellipse 72% 22% at 50% 0%, rgba(154,45,25,.2), transparent 72%), radial-gradient(ellipse 70% 18% at 50% 100%, rgba(143,38,23,.16), transparent 74%), linear-gradient(90deg, #220c0b 0%, #4a1610 50%, #220c0b 100%)',
        color: 'var(--customer-text)',
      } as CSSProperties}
    >
      <div className="relative min-h-[470px] overflow-hidden border-y border-[color:var(--menu-accent)]/40 sm:min-h-[520px] lg:min-h-[570px]">
        <div className="absolute inset-y-0 left-0 hidden w-[50%] sm:block lg:w-[44%]">
          <Image
            src="/menu/hero/cherry-zen-still-life.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 44vw, 58vw"
            className="object-cover object-left"
            style={{
              filter: 'brightness(1.22) saturate(1.2) contrast(1.05)',
              WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 62%, transparent 100%)',
              maskImage: 'linear-gradient(90deg, #000 0%, #000 62%, transparent 100%)',
            }}
          />
        </div>
        <div className="absolute inset-0 sm:hidden">
          <Image
            key={`mobile-${hero.src}`}
            src={hero.src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[58%_center]"
          />
        </div>
        <div
          className="absolute inset-y-0 right-0 hidden w-[76%] sm:block lg:w-[66%]"
          style={{ WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,.48) 14%, #000 31%)', maskImage: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,.48) 14%, #000 31%)' }}
        >
          <Image
            key={hero.src}
            src={hero.src}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 66vw, 86vw"
            className="object-cover"
            style={{ objectPosition: hero.position }}
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,5,4,.86)_0%,rgba(10,5,4,.72)_45%,rgba(10,5,4,.3)_78%,rgba(10,5,4,.12)_100%)] sm:hidden" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(12,6,4,.46)_0%,rgba(12,6,4,.7)_18%,rgba(13,7,5,.6)_36%,rgba(10,5,4,.12)_58%,transparent_78%)] sm:block" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,4,3,.62)_0%,transparent_28%,rgba(8,4,3,.08)_100%)]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(125deg, transparent 0, transparent 34px, rgba(217,154,61,.07) 35px, transparent 36px)' }} />

        <div className="relative mx-auto flex min-h-[470px] max-w-[1920px] items-center px-5 py-16 sm:min-h-[520px] sm:px-10 lg:min-h-[570px] lg:px-20 xl:px-28">
          <div className="relative z-10 w-full min-w-0 max-w-[590px] sm:pl-12 lg:pl-24">
            <div className="mb-6 flex items-center gap-4">
              <span className="h-px w-12 bg-[var(--menu-accent)]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.42em] text-white/80 sm:text-xs">{t('menu.eyebrow')}</span>
            </div>
            <h2 className="max-w-[10ch] font-display text-[43px] font-semibold leading-[1.04] text-white sm:text-6xl lg:text-7xl xl:text-[82px]">
              {t('menu.title')}
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              {t('menu.subtitle')}
            </p>
            <a href="#menu-list" className="group mt-7 inline-flex items-center gap-3 border-b border-[color:var(--menu-accent)] pb-2 text-sm font-semibold text-white transition-colors hover:text-white/75 sm:mt-9">
              {exploreLabel}
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--menu-accent)] text-white transition-transform group-hover:translate-x-1">→</span>
            </a>
          </div>

          <div className="pointer-events-none absolute left-5 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-3 text-white/70 xl:flex">
            <span className="[writing-mode:vertical-rl] font-display text-base tracking-[0.32em]">日本の味</span>
            <span className="border border-[color:var(--menu-accent)] px-1.5 py-2 text-[9px] font-bold leading-none text-white">JAPA</span>
          </div>
        </div>
      </div>

      <div className="relative border-b border-[color:var(--menu-accent)]/45 bg-[linear-gradient(90deg,#220c0b_0%,#4a1610_50%,#220c0b_100%)] shadow-[0_-18px_55px_rgba(11,5,3,.62)]">
        <div className="pointer-events-none absolute inset-0 opacity-25" style={{ backgroundImage: 'linear-gradient(90deg, transparent, rgba(122,38,31,.32), transparent)' }} />
        <div className="relative mx-auto flex max-w-[1600px] gap-3 overflow-x-auto px-4 py-5 scrollbar-hide sm:px-8 sm:py-6">
          <button
            onClick={() => selectCategory(ALL_CATEGORIES)}
            className="flex min-h-12 flex-shrink-0 items-center gap-2.5 whitespace-nowrap border px-5 font-sans text-[13px] font-semibold uppercase tracking-[0.045em] shadow-sm transition-all hover:-translate-y-px hover:brightness-110 sm:px-6 sm:text-sm"
            style={currentActive === ALL_CATEGORIES ? {
              borderRadius: '999px', backgroundColor: MENU_MAHOGANY, borderColor: MENU_MAHOGANY, color: '#fff', boxShadow: '0 6px 18px rgba(74,22,16,.34)',
            } : {
              borderRadius: '999px', background: 'rgba(18,8,7,.82)', borderColor: 'rgba(122,38,31,.68)', color: 'rgba(255,255,255,.86)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.05), 0 5px 14px rgba(0,0,0,.22)',
            }}
          >
            <CategoryIcon />
            {locale === 'vi' ? 'Tất cả' : 'All'}
            <span className="text-[11px] font-semibold opacity-55">{menuCategories.reduce((total, category) => total + category.items.length, 0)}</span>
          </button>
          {menuCategories.map((category, categoryIndex) => {
            const categoryClass = 'flex min-h-12 flex-shrink-0 items-center gap-2.5 whitespace-nowrap border px-5 font-sans text-[13px] font-semibold uppercase tracking-[0.045em] shadow-sm transition-all hover:-translate-y-px hover:brightness-110 sm:px-6 sm:text-sm'
            const categoryStyle = currentActive === category.id ? {
              borderRadius: '999px', backgroundColor: MENU_MAHOGANY, borderColor: MENU_MAHOGANY, color: '#fff', boxShadow: '0 6px 18px rgba(74,22,16,.34)',
            } : {
              borderRadius: '999px', background: 'rgba(18,8,7,.82)', borderColor: 'rgba(122,38,31,.68)', color: 'rgba(255,255,255,.86)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.05), 0 5px 14px rgba(0,0,0,.22)',
            }
            const content = <><CategoryIcon index={categoryIndex + 1} />{tCategory(category.id, category.name)}<span className="text-[11px] font-semibold tracking-normal opacity-55">{category.items.length}</span></>

            return category.id === 'japa-pdf-wagyu' ? (
              <Link key={category.id} href="/wagyu" className={categoryClass} style={categoryStyle}>{content}</Link>
            ) : (
              <button key={category.id} onClick={() => selectCategory(category.id)} className={categoryClass} style={categoryStyle}>{content}</button>
            )
          })}
        </div>
      </div>

      <div id="menu-list" ref={listTopRef} className="relative mx-auto max-w-7xl scroll-mt-40 px-4 py-10 sm:px-6 sm:py-14">
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 top-0 w-screen -translate-x-1/2"
          style={{
            background: 'radial-gradient(ellipse 78% 20% at 24% 0%, rgba(158,50,29,.2), transparent 72%), radial-gradient(ellipse 76% 18% at 78% 100%, rgba(148,42,25,.17), transparent 74%), radial-gradient(ellipse at 50% 52%, rgba(255,218,162,.045), transparent 48%), linear-gradient(90deg, #220c0b 0%, #4a1610 50%, #220c0b 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 top-0 w-screen -translate-x-1/2 opacity-30"
          style={{
            backgroundImage: 'repeating-linear-gradient(115deg, transparent 0, transparent 48px, rgba(122,38,31,.08) 49px, transparent 50px)',
          }}
        />
        <div
          className="pointer-events-none absolute -left-5 top-3 h-44 w-64 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 0 17px, rgba(122,38,31,.72) 18px 19px, transparent 20px 24px, rgba(122,38,31,.45) 25px 26px, transparent 27px), radial-gradient(circle at 50% 100%, transparent 0 17px, rgba(122,38,31,.72) 18px 19px, transparent 20px 24px, rgba(122,38,31,.45) 25px 26px, transparent 27px)',
            backgroundPosition: '0 0, 32px 16px',
            backgroundSize: '64px 32px',
            WebkitMaskImage: 'linear-gradient(135deg, #000 0%, rgba(0,0,0,.7) 45%, transparent 82%)',
            maskImage: 'linear-gradient(135deg, #000 0%, rgba(0,0,0,.7) 45%, transparent 82%)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-5 bottom-3 h-40 w-60 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 0 17px, rgba(122,38,31,.72) 18px 19px, transparent 20px 24px, rgba(122,38,31,.45) 25px 26px, transparent 27px), radial-gradient(circle at 50% 100%, transparent 0 17px, rgba(122,38,31,.72) 18px 19px, transparent 20px 24px, rgba(122,38,31,.45) 25px 26px, transparent 27px)',
            backgroundPosition: '0 0, 32px 16px',
            backgroundSize: '64px 32px',
            WebkitMaskImage: 'linear-gradient(315deg, #000 0%, rgba(0,0,0,.65) 42%, transparent 82%)',
            maskImage: 'linear-gradient(315deg, #000 0%, rgba(0,0,0,.65) 42%, transparent 82%)',
          }}
        />
        <div className="relative mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <div className="mb-2 flex items-center gap-4">
              <span className="h-px w-10 bg-[var(--menu-accent)]" />
              <h3
                className="font-display text-3xl font-semibold sm:text-4xl"
                style={{ color: '#fff', textShadow: '0 2px 16px rgba(122,38,31,.28)' }}
              >
                {sectionTitle}
              </h3>
            </div>
            <p className="pl-14 text-sm text-white/55">{activeItems.length} {t('cart.items_count')}</p>
          </div>
          <span className="hidden shrink-0 text-sm font-semibold text-white/75 sm:block">
            {paginationLabels.page} {safePage}/{pageCount}
          </span>
        </div>

        <div className="relative">
          <MenuCategoryPresentation categoryId={currentCategory?.id} items={visibleItems} />
        </div>

        <nav aria-label="Pagination" className="relative mt-10 flex flex-wrap items-center justify-center gap-2 sm:mt-14">
          <button
            type="button"
            onClick={() => selectPage(safePage - 1)}
            disabled={safePage === 1}
            className="inline-flex min-h-11 items-center justify-center border border-[color:var(--menu-accent)]/60 px-4 text-sm font-semibold text-white/80 transition-colors hover:border-[color:var(--menu-accent)] hover:bg-[var(--menu-accent)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            style={{ borderRadius: '6px' }}
          >
            <span className="mr-2" aria-hidden="true">←</span>{paginationLabels.previous}
          </button>

          {paginationItems.map(item => typeof item === 'number' ? (
              <button
                key={item}
                type="button"
                onClick={() => selectPage(item)}
                aria-current={safePage === item ? 'page' : undefined}
                aria-label={`${paginationLabels.page} ${item}`}
                className="inline-flex h-11 min-w-11 items-center justify-center border px-3 text-sm font-bold transition-colors"
                style={safePage === item ? {
                  borderRadius: '6px', backgroundColor: MENU_MAHOGANY, borderColor: MENU_MAHOGANY, color: '#fff', boxShadow: '0 5px 16px rgba(74,22,16,.28)',
                } : {
                  borderRadius: '6px', backgroundColor: 'rgba(18,8,7,.72)', borderColor: 'rgba(122,38,31,.55)', color: 'rgba(255,255,255,.78)',
                }}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="inline-flex h-11 min-w-7 items-center justify-center text-white/55" aria-hidden="true">•••</span>
            ))}

          <button
            type="button"
            onClick={() => selectPage(safePage + 1)}
            disabled={safePage === pageCount}
            className="inline-flex min-h-11 items-center justify-center border border-[color:var(--menu-accent)]/60 px-4 text-sm font-semibold text-white/80 transition-colors hover:border-[color:var(--menu-accent)] hover:bg-[var(--menu-accent)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            style={{ borderRadius: '6px' }}
          >
            {paginationLabels.next}<span className="ml-2" aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </section>
  )
}
