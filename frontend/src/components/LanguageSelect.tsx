'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import { LOCALES, LOCALE_LABEL, type Locale } from '@/i18n/dictionary'

interface LanguageSelectProps {
  className?: string
  compact?: boolean
}

export default function LanguageSelect({ className = '', compact = false }: LanguageSelectProps) {
  const { t, locale, setLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutside = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function choose(nextLocale: Locale) {
    setLocale(nextLocale)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t('lang.label')}</span>
      <svg aria-hidden className="pointer-events-none absolute left-2.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
      </svg>
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-label={t('lang.label')}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`h-9 cursor-pointer bg-transparent pl-8 pr-7 text-left text-xs font-semibold outline-none ${compact ? 'w-[116px]' : 'w-[142px]'}`}
      >
        <span className="block truncate">{LOCALE_LABEL[locale]}</span>
      </button>
      <svg aria-hidden className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" /></svg>

      {open && (
        <div
          role="listbox"
          aria-label={t('lang.label')}
          className="absolute right-0 top-[calc(100%+8px)] z-[120] min-w-[180px] overflow-hidden rounded-xl border border-[#c83228]/45 bg-[#260d0b] p-1.5 text-white shadow-[0_18px_45px_rgba(10,3,2,.45)]"
          style={{ colorScheme: 'dark', opacity: 1, backdropFilter: 'none' }}
        >
          {LOCALES.map(item => {
            const selected = item === locale
            return (
              <button
                key={item}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => choose(item)}
                className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold opacity-100 transition-colors ${selected ? 'bg-[#c83228] text-white' : 'bg-transparent text-white/75 hover:bg-white/[.06] hover:text-white'}`}
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                  {selected && <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10 4 4 8-9" /></svg>}
                </span>
                <span>{LOCALE_LABEL[item]}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
