'use client'

import LanguageSelect from '@/components/LanguageSelect'

interface AuthCardProps {
  eyebrow: string
  title?: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export default function AuthCard({ eyebrow, title, subtitle, children, footer }: AuthCardProps) {
  const hasTitle = Boolean(title)

  return (
    <div className="w-full max-w-md relative">
      {/* Card */}
      <div
        className="
          auth-card relative overflow-hidden rounded-2xl border border-gold/25
          bg-[linear-gradient(145deg,rgba(34,20,15,0.98),rgba(15,10,8,0.98))]
          px-5 py-7 text-parchment sm:rounded-3xl sm:px-10 sm:py-9
          shadow-[0_30px_80px_-34px_rgba(0,0,0,0.95),0_0_0_1px_rgba(182,122,53,0.08)]
          before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px
          before:bg-gradient-to-r before:from-transparent before:via-gold/80 before:to-transparent
        "
      >
        <LanguageSelect compact className="absolute right-4 top-4 z-10 rounded-full bg-gold/10 text-gold shadow-[0_0_0_1px_rgba(182,122,53,0.28)] hover:bg-gold/20 sm:right-5 sm:top-5" />

        {/* Editorial header */}
        <div className={`mb-6 sm:mb-7 ${hasTitle ? 'pr-14 sm:pr-16' : 'text-center mt-1'}`}>
          <span
            className={`
              inline-block text-[11px] uppercase tracking-[0.18em] text-amber font-semibold
              ${hasTitle ? 'mb-3' : ''}
            `}
          >
            {eyebrow}
          </span>
          {hasTitle && (
            <h1 className="font-display text-[28px] sm:text-[32px] leading-[1.15] text-parchment font-medium">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-3 text-[15px] leading-[1.6] text-parchment/60">
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>

      {footer && <div className="mt-6 text-center text-sm text-parchment/70">{footer}</div>}
    </div>
  )
}
