'use client'

import { useI18n } from '@/i18n/I18nContext'
import { useStoreSettings } from '@/lib/storeApi'
import { STORE_FALLBACK, mapsUrl } from '@/config/store'
import { MapPinIcon, ClockIcon, TruckIcon, ShoppingBagIcon, ArrowRightIcon } from './Icons'

export default function ContactSection() {
  const { t } = useI18n()
  const { store } = useStoreSettings()
  const addressLine = store?.address ?? STORE_FALLBACK.address.fullLine
  const pickupOnly  = store?.fulfillment?.delivery === false
  return (
    <section
      id="contact"
      className="relative border-t border-[#c83228]/35 py-14 sm:py-18 lg:py-24"
      style={{
        backgroundColor: '#260d0b',
        backgroundImage: 'radial-gradient(ellipse 62% 34% at 50% 0%, rgba(200,50,40,.15), transparent 72%), linear-gradient(90deg, #220c0b 0%, #3a100d 50%, #220c0b 100%)',
        color: 'var(--customer-text)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-9 sm:mb-14">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c83228]/70" />
            <span className="text-xs font-semibold uppercase tracking-[0.4em] text-white/75">
              {t('contact.eyebrow')}
            </span>
            <div className="h-px w-10 bg-[#c83228]/70" />
          </div>
          <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">
            {t('contact.title')}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-[#c83228]/40 bg-white/[.045] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#c83228]/75 hover:shadow-xl sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#c83228]/15 text-[#c83228]">
              <MapPinIcon className="w-5 h-5" />
            </div>
            <h3 className="mb-3 font-display text-xl font-bold text-white">{t('contact.address')}</h3>
            <p className="mb-4 whitespace-pre-line leading-relaxed text-white/65">
              {addressLine}
              {'\n'}
              {t('contact.address.country')}
            </p>
            <a
              href={mapsUrl(addressLine)}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 text-sm font-semibold text-white transition-colors hover:text-[#c83228]"
            >
              <span>{t('contact.openMap')}</span>
              <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>

          <div className="rounded-3xl border border-[#c83228]/40 bg-white/[.045] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#c83228]/75 hover:shadow-xl sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#c83228]/15 text-[#c83228]">
              <ClockIcon className="w-5 h-5" />
            </div>
            <h3 className="mb-3 font-display text-xl font-bold text-white">{t('contact.hours.title')}</h3>
            <div className="space-y-2.5 text-white/65">
              <div className="flex justify-between gap-4">
                <span className="font-medium">{t('contact.hours.weekdays')}</span>
                <span>11:30 – 22:30</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#c83228]/30 pt-2.5">
                <span className="font-medium">{t('contact.hours.sunday')}</span>
                <span className="font-medium text-[#c83228]">{t('contact.hours.closed')}</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-white/40">{t('contact.hours.note')}</p>
          </div>

          <div className="rounded-3xl border border-[#c83228]/55 bg-[#c83228]/[.08] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/25 sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#c83228]/20 text-[#c83228]">
              {pickupOnly ? <ShoppingBagIcon className="w-5 h-5" /> : <TruckIcon className="w-5 h-5" />}
            </div>
            <h3 className="mb-3 font-display text-xl font-bold text-white">{t('contact.order.title')}</h3>
            <p className="mb-6 text-sm leading-relaxed text-white/70">
              {t(pickupOnly ? 'contact.order.desc_pickup' : 'contact.order.desc')}
            </p>
            <a
              href="#menu"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c83228] px-6 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:scale-[1.02] hover:bg-[#a9251e] active:scale-95"
            >
              <span>{t('contact.order.cta')}</span>
              <ArrowRightIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
