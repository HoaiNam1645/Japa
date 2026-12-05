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
      <div
        className="
          auth-card relative overflow-visible rounded-2xl border border-white/[0.12]
          bg-[linear-gradient(145deg,rgba(20,20,20,0.98),rgba(8,8,8,0.99))]
          px-5 pb-7 pt-4 text-white sm:rounded-3xl sm:px-9 sm:pb-9 sm:pt-5
          shadow-[0_30px_80px_-34px_rgba(0,0,0,0.95),0_0_0_1px_rgba(200,50,40,0.08)]
          before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px
          before:bg-gradient-to-r before:from-transparent before:via-[#c83228]/80 before:to-transparent
        "
      >
        <div className="mb-3 flex justify-end sm:mb-4">
          <LanguageSelect compact className="z-10 rounded-full bg-white/[0.05] text-white/80 ring-1 ring-inset ring-white/[0.12] transition hover:bg-white/[0.09] hover:text-white" />
        </div>

        <div className={`mb-6 sm:mb-7 ${hasTitle ? '' : 'text-center'}`}>
          <span
            className={`
              inline-block text-[11px] uppercase tracking-[0.18em] text-[#ef4a42] font-semibold
              ${hasTitle ? 'mb-3' : ''}
            `}
          >
            {eyebrow}
          </span>
          {hasTitle && (
            <h1 className="font-display text-[28px] sm:text-[32px] leading-[1.15] text-white font-medium">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-3 text-[15px] leading-[1.6] text-white/60">
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>

      {footer && <div className="mt-5 text-center text-sm text-white/65 sm:mt-6">{footer}</div>}
    </div>
  )
}
