'use client'

import Link from 'next/link'

interface ErrorViewProps {
  /** Mã trạng thái lớn hiển thị mờ (vd "401"). */
  code?: string | number
  /** Eyebrow ngắn uppercase (vd "Anmeldung erforderlich"). */
  eyebrow?: string
  /** Title chính (serif lớn). */
  title: string
  /** Body description. */
  description?: string
  /** Primary CTA — { label, href } or { label, onClick }. */
  primary?: { label: string; href?: string; onClick?: () => void }
  /** Secondary link (ghost). */
  secondary?: { label: string; href: string }
}

export default function ErrorView({
  code,
  eyebrow,
  title,
  description,
  primary,
  secondary,
}: ErrorViewProps) {
  return (
    <main
      className="
        storefront-auth-bg relative min-h-dvh flex flex-col items-center justify-center px-4 py-12
      "
    >
      <div className="w-full max-w-md relative">
        <div
          className="
            relative bg-[var(--customer-panel)] border border-gold/25 rounded-3xl px-8 sm:px-10 py-10 text-center
            shadow-[0_28px_70px_-34px_rgba(0,0,0,0.95)]
          "
        >
          {code != null && (
            <div
              aria-hidden
              className="font-display text-[88px] leading-none text-gold/10 font-medium select-none mb-2"
            >
              {code}
            </div>
          )}

          {eyebrow && (
            <span className="inline-block text-[11px] uppercase tracking-[0.18em] text-amber font-semibold mb-3">
              {eyebrow}
            </span>
          )}

          <h1 className="font-display text-[28px] sm:text-[32px] leading-[1.15] text-parchment font-medium">
            {title}
          </h1>

          {description && (
            <p className="mt-3 text-[15px] leading-[1.6] text-parchment/60">
              {description}
            </p>
          )}

          {primary && (
            <div className="mt-7">
              {primary.href ? (
                <Link
                  href={primary.href}
                  className="
                    inline-flex items-center justify-center w-full h-12 rounded-xl
                    bg-[var(--customer-accent)] text-white font-semibold text-[15px]
                    shadow-[0_0_0_1px_rgba(224,24,24,0.45),0_8px_24px_-10px_rgba(224,24,24,0.55)]
                    hover:bg-[var(--customer-accent-hover)] transition
                  "
                >
                  {primary.label}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={primary.onClick}
                  className="
                    inline-flex items-center justify-center w-full h-12 rounded-xl
                    bg-[var(--customer-accent)] text-white font-semibold text-[15px]
                    shadow-[0_0_0_1px_rgba(224,24,24,0.45),0_8px_24px_-10px_rgba(224,24,24,0.55)]
                    hover:bg-[var(--customer-accent-hover)] transition
                  "
                >
                  {primary.label}
                </button>
              )}
            </div>
          )}
        </div>

        {secondary && (
          <div className="mt-6 text-center">
            <Link
              href={secondary.href}
              className="text-[14px] text-parchment/65 hover:text-gold transition"
            >
              ← {secondary.label}
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
