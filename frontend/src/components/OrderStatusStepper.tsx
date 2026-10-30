'use client'

import { useI18n } from '@/i18n/I18nContext'
import type { TKey } from '@/i18n/dictionary'
import type { OrderStatus } from '@/types'

const STEPS: { key: Exclude<OrderStatus, 'cancelled'>; labelKey: TKey }[] = [
  { key: 'placed',    labelKey: 'stepper.placed' },
  { key: 'preparing', labelKey: 'stepper.preparing' },
  { key: 'shipping',  labelKey: 'stepper.shipping' },
  { key: 'delivered', labelKey: 'stepper.delivered' },
]

interface Props {
  status: OrderStatus
}

export default function OrderStatusStepper({ status }: Props) {
  const { t } = useI18n()

  if (status === 'cancelled') {
    return (
      <div className="rounded-xl border border-[var(--customer-border-strong)] bg-[var(--customer-panel)] px-4 py-3.5 text-center">
        <div className="font-display text-[15px] font-medium text-[var(--customer-text)] leading-tight">
          {t('stepper.cancelled.title')}
        </div>
        <div className="text-[13px] text-[var(--customer-subtle)] mt-0.5 leading-snug">
          {t('stepper.cancelled.body')}
        </div>
      </div>
    )
  }

  const activeIndex = STEPS.findIndex((s) => s.key === status)

  return (
    <div className="w-full">
      <div className="relative flex items-start justify-between">
        {/* connector — base line */}
        <div className="absolute top-2.5 left-2.5 right-2.5 h-px bg-[var(--customer-border-strong)]" />
        {/* connector — progress */}
        <div
          className="absolute top-2.5 left-2.5 h-px bg-[var(--customer-accent)] transition-all duration-500"
          style={{
            width: `calc((100% - 1.25rem) * ${activeIndex / (STEPS.length - 1)})`,
          }}
        />

        {STEPS.map((step, idx) => {
          const state: 'done' | 'current' | 'upcoming' =
            idx < activeIndex ? 'done' : idx === activeIndex ? 'current' : 'upcoming'

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center flex-1">
              {state === 'current' ? (
                <div
                  className="w-5 h-5 rounded-full bg-[var(--customer-accent)]"
                  style={{ boxShadow: '0 0 0 4px var(--customer-panel), 0 0 0 5px var(--customer-accent)' }}
                />
              ) : state === 'done' ? (
                <div className="w-5 h-5 rounded-full bg-[var(--customer-accent)] flex items-center justify-center">
                  <svg
                    className="w-2.5 h-2.5 text-[var(--customer-text)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                </div>
              ) : (
                <div
                  className="w-5 h-5 rounded-full bg-[var(--customer-panel)]"
                  style={{ boxShadow: '0 0 0 1px var(--customer-border-strong)' }}
                />
              )}
              <div
                className={`mt-2.5 text-[11px] sm:text-[12px] text-center max-w-[110px] leading-snug ${
                  state === 'current'
                    ? 'text-[var(--customer-text)] font-medium'
                    : state === 'done'
                    ? 'text-[var(--customer-muted)]'
                    : 'text-[var(--customer-subtle)]'
                }`}
                style={{ letterSpacing: '0.12px' }}
              >
                {t(step.labelKey)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
