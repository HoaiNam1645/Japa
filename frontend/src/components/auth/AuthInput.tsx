'use client'

import { forwardRef, useId } from 'react'

interface AuthInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string
  hint?: string
  error?: string | null
  trailing?: React.ReactNode
}

const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(function AuthInput(
  { label, hint, error, trailing, id, className = '', ...rest },
  ref,
) {
  const reactId = useId()
  const inputId = id ?? `auth-input-${reactId}`
  const hasError = Boolean(error)

  return (
    <div className="flex flex-col">
      <label
        htmlFor={inputId}
        className="text-[13px] font-medium text-parchment/80 mb-1.5"
      >
        {label}
      </label>

      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          {...rest}
          className={`
            w-full h-11 px-4 ${trailing ? 'pr-11' : ''}
            rounded-xl bg-black/35 text-parchment placeholder:text-parchment/30
            text-[15px] leading-none
            transition
            shadow-[inset_0_0_0_1px_rgba(182,122,53,0.3)]
            focus:outline-none focus:bg-black/50
            focus:shadow-[inset_0_0_0_1px_rgba(182,122,53,0.8),0_0_0_4px_rgba(182,122,53,0.14)]
            disabled:opacity-60 disabled:cursor-not-allowed
            ${hasError ? '!shadow-[inset_0_0_0_1.5px_rgba(181,51,51,0.55),0_0_0_3px_rgba(181,51,51,0.12)]' : ''}
            ${className}
          `}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-3 flex items-center text-parchment/45">
            {trailing}
          </div>
        )}
      </div>

      {hasError ? (
        <p className="mt-1.5 text-[12.5px] text-[#b53333]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12.5px] text-parchment/50">{hint}</p>
      ) : null}
    </div>
  )
})

export default AuthInput
