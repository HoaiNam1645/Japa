'use client'

import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'ghost'

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

export default function AuthButton({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className = '',
  ...rest
}: AuthButtonProps) {
  const isPrimary = variant === 'primary'

  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`
        relative w-full h-12 rounded-xl font-semibold text-[15px]
        transition focus:outline-none
        disabled:opacity-60 disabled:cursor-not-allowed
        ${
          isPrimary
            ? `
              bg-[#c83228] text-white
              shadow-[0_0_0_1px_rgba(239,74,66,0.35),0_10px_26px_-12px_rgba(200,50,40,0.8)]
              hover:bg-[#dc3b32]
              focus:shadow-[0_0_0_1px_rgba(239,74,66,0.5),0_0_0_4px_rgba(200,50,40,0.2),0_10px_26px_-12px_rgba(200,50,40,0.8)]
            `
            : `
              bg-white/[0.04] text-white/85
              shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]
              hover:bg-white/[0.09] hover:text-white
              focus:shadow-[inset_0_0_0_1px_rgba(200,50,40,0.85),0_0_0_3px_rgba(200,50,40,0.12)]
            `
        }
        ${className}
      `}
    >
      <span
        className={`flex items-center justify-center gap-2 transition ${
          loading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {children}
      </span>

      {loading && (
        <span
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden
        >
          <span
            className={`w-4 h-4 rounded-full border-2 border-current border-r-transparent animate-spin`}
          />
        </span>
      )}
    </button>
  )
}
