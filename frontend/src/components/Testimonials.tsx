'use client'

import { useI18n } from '@/i18n/I18nContext'
import type { TKey } from '@/i18n/dictionary'
import { StarIcon, QuoteIcon } from './Icons'

const reviews: { name: string; rating: number; textKey: TKey }[] = [
  { name: 'Anna M.',    rating: 5, textKey: 'testimonials.review1.text' },
  { name: 'Michael K.', rating: 5, textKey: 'testimonials.review2.text' },
  { name: 'Linh T.',    rating: 5, textKey: 'testimonials.review3.text' },
]

export default function Testimonials() {
  const { t } = useI18n()
  return (
    <section
      className="relative overflow-hidden py-14 sm:py-18 lg:py-24"
      style={{
        backgroundColor: '#260d0b',
        backgroundImage: 'radial-gradient(ellipse 65% 38% at 50% 0%, rgba(200,50,40,.17), transparent 72%), linear-gradient(90deg, #220c0b 0%, #3a100d 50%, #220c0b 100%)',
      }}
    >
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c83228]/55 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#c83228]/55 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-9 sm:mb-14">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c83228]/70" />
            <span className="text-xs font-semibold uppercase tracking-[0.4em] text-white/75">
              {t('testimonials.eyebrow')}
            </span>
            <div className="h-px w-10 bg-[#c83228]/70" />
          </div>
          <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            {t('testimonials.title_pre')}
            <span className="block italic text-[#c83228]">{t('testimonials.title_accent')}</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review.name}
              className="relative rounded-3xl border border-[#c83228]/40 bg-white/[.045] p-5 backdrop-blur-sm transition-colors hover:border-[#c83228]/75 sm:p-7"
            >
              <QuoteIcon className="absolute right-6 top-6 h-8 w-8 text-[#c83228]/25" />

              <div className="mb-4 flex gap-0.5 text-[#c83228]">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <StarIcon key={i} className="w-4 h-4" />
                ))}
              </div>

              <p className="mb-5 text-sm leading-relaxed text-white/85">
                {t(review.textKey)}
              </p>

              <div className="border-t border-[#c83228]/30 pt-4">
                <div className="font-display font-bold text-white">{review.name}</div>
                <div className="mt-0.5 text-xs text-white/50">{t('testimonials.source')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
