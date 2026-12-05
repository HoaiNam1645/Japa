'use client'

import Link from 'next/link'
import { useMenuCategories } from '@/lib/menuApi'
import { useI18n } from '@/i18n/I18nContext'
import { useStoreSettings } from '@/lib/storeApi'
import { STORE_FALLBACK, SOCIAL_LINKS, telHref } from '@/config/store'
import { InstagramIcon, FacebookIcon, MapPinIcon, ClockIcon, PhoneIcon } from './Icons'
import WagyuText from './WagyuText'
import { formatStoreHours } from '@/lib/openingHours'

export default function Footer() {
  const { t, tCategory, locale } = useI18n()
  const menuCategories = useMenuCategories()
  const { store } = useStoreSettings()
  const year = new Date().getFullYear()

  // Address + phone từ DB (admin sửa được trong Settings), fallback constants nếu chưa load.
  const addressLine = store?.address ?? STORE_FALLBACK.address.fullLine
  const phone       = store?.hotline ?? STORE_FALLBACK.phone
  const openingHours = formatStoreHours(store?.openHours, locale)

  return (
    <footer
      className="yen-surface relative border-t border-white/10 bg-[#0b0b0b] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-10 grid grid-cols-1 gap-9 sm:mb-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.35fr_1.15fr_1fr]">
          <div>
            <div className="yen-display mb-2 text-3xl tracking-wide text-white">
              JAPA
            </div>
            <div className="mb-5 text-[11px] uppercase tracking-[0.24em] text-white/65">
              Japanese Restaurant · {STORE_FALLBACK.city}
            </div>
            <p className="mb-6 max-w-md text-sm leading-relaxed text-white/75">
              {t('footer.description')}
            </p>
            <div className="flex items-center gap-3">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c83228]/45 text-white/70 transition-colors hover:border-[#c83228] hover:bg-[#c83228] hover:text-white"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c83228]/45 text-white/70 transition-colors hover:border-[#c83228] hover:bg-[#c83228] hover:text-white"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="yen-kicker mb-5">
              {t('footer.menu')}
            </h4>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5">
              <li>
                <Link href="/blog" className="text-sm text-white/78 transition-colors hover:text-white">
              {({ vi: 'Blog', de: 'Journal', en: 'Journal', ru: 'Журнал', zh: '博客', ja: 'ジャーナル' } as const)[locale]}
                </Link>
              </li>
              <li>
                <Link href="/wagyu" className="text-sm text-white/78 transition-colors hover:text-white">
                  <WagyuText text="Wagyu A5" />
                </Link>
              </li>
              {menuCategories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href="/menu"
                    className="text-sm text-white/78 transition-colors hover:text-white"
                  >
                    <WagyuText text={tCategory(cat.id, cat.name)} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="yen-kicker mb-5">
              {t('footer.contact')}
            </h4>
            <ul className="space-y-3 text-sm text-white/78">
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#c83228]" />
                <span className="whitespace-pre-line">{addressLine}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <PhoneIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#c83228]" />
                <a href={telHref(phone)} className="transition-colors hover:text-white">
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#c83228]" />
                <span className="space-y-1">
                  {openingHours.length > 0 ? openingHours.map(line => <span key={line} className="block">{line}</span>) : <span>—</span>}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#c83228]/25 pt-6 text-xs text-white/72 sm:flex-row">
          <p>© {year} {STORE_FALLBACK.name} · {t('footer.rights')}</p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <a href="#" className="transition-colors hover:text-white">{t('footer.imprint')}</a>
            <a href="#" className="transition-colors hover:text-white">{t('footer.privacy')}</a>
            <a href="#" className="transition-colors hover:text-white">{t('footer.terms')}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
