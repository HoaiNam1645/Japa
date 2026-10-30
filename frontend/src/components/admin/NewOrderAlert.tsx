'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/i18n/I18nContext'
import { api } from '@/lib/api'
import { formatCurrency } from '@/lib/currency'
import {
  useStaffOrdersSocket,
  type NotificationAcknowledgedPayload,
  type NotificationPayload,
} from '@/lib/socket'

interface PendingResponse {
  notifications: NotificationPayload[]
}

const CHANNEL_NAME = 'japa-order-alerts'

function isPendingOrderAlert(notification: NotificationPayload): boolean {
  const metadata = notification.metadata ?? {}
  return notification.type === 'order_created'
    && metadata.alertEnabled === true
    && !metadata.acknowledgedAt
}

function mergeAlerts(
  current: NotificationPayload[],
  incoming: NotificationPayload[],
): NotificationPayload[] {
  const byId = new Map(current.map(item => [item.id, item]))
  for (const item of incoming) {
    if (isPendingOrderAlert(item)) byId.set(item.id, item)
  }
  return [...byId.values()].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
}

export default function NewOrderAlert() {
  const { t, locale, formatDate } = useI18n()
  const router = useRouter()
  const [alerts, setAlerts] = useState<NotificationPayload[]>([])
  const [acknowledging, setAcknowledging] = useState(false)
  const [error, setError] = useState(false)
  const audioContextRef = useRef<AudioContext | null>(null)
  const channelRef = useRef<BroadcastChannel | null>(null)

  const active = alerts[0] ?? null
  const metadata = useMemo(
    () => (active?.metadata ?? {}) as Record<string, unknown>,
    [active],
  )

  const removeAlert = useCallback((id: string) => {
    setAlerts(current => current.filter(item => item.id !== id))
    setAcknowledging(false)
    setError(false)
  }, [])

  const onNotification = useCallback((notification: NotificationPayload) => {
    if (!isPendingOrderAlert(notification)) return
    setAlerts(current => mergeAlerts(current, [notification]))
  }, [])

  const onAcknowledged = useCallback((payload: NotificationAcknowledgedPayload) => {
    removeAlert(payload.id)
  }, [removeAlert])

  useStaffOrdersSocket({
    onNotification,
    onNotificationAcknowledged: onAcknowledged,
  })

  useEffect(() => {
    let cancelled = false
    void api<PendingResponse>('/notifications/order-alerts/pending')
      .then(response => {
        if (!cancelled) setAlerts(current => mergeAlerts(current, response.notifications))
      })
      .catch(errorValue => console.warn('[order-alert] fetch pending failed:', errorValue))
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const channel = new BroadcastChannel(CHANNEL_NAME)
    channelRef.current = channel
    channel.onmessage = event => {
      const id = (event.data as { acknowledgedId?: unknown } | null)?.acknowledgedId
      if (typeof id === 'string') removeAlert(id)
    }
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [removeAlert])

  // Unlock Web Audio on the first admin interaction, before an order arrives.
  useEffect(() => {
    const unlock = () => {
      try {
        const AudioContextClass = window.AudioContext
          ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AudioContextClass) return
        const context = audioContextRef.current ?? new AudioContextClass()
        audioContextRef.current = context
        if (context.state === 'suspended') void context.resume()
      } catch {
        // The active-alert listener retries if the browser still blocks audio.
      }
    }
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => {
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('keydown', unlock)
    }
  }, [])

  const playAlertTone = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext
        ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      const context = audioContextRef.current ?? new AudioContextClass()
      audioContextRef.current = context
      if (context.state === 'suspended') void context.resume()
      if (context.state !== 'running') return

      const now = context.currentTime
      const gain = context.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)
      gain.connect(context.destination)

      for (const [index, frequency] of [740, 988].entries()) {
        const oscillator = context.createOscillator()
        const start = now + index * 0.12
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(frequency, start)
        oscillator.connect(gain)
        oscillator.start(start)
        oscillator.stop(start + 0.24)
      }
    } catch (errorValue) {
      console.warn('[order-alert] audio unavailable:', errorValue)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    playAlertTone()
    const interval = window.setInterval(playAlertTone, 1_000)
    const unlockAudio = () => playAlertTone()
    document.addEventListener('pointerdown', unlockAudio, { once: true })
    document.addEventListener('keydown', unlockAudio, { once: true })
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('pointerdown', unlockAudio)
      document.removeEventListener('keydown', unlockAudio)
    }
  }, [active, playAlertTone])

  useEffect(() => () => {
    if (audioContextRef.current) void audioContextRef.current.close()
  }, [])

  async function acknowledge() {
    if (!active || acknowledging) return
    setAcknowledging(true)
    setError(false)
    try {
      await api(`/notifications/${active.id}/acknowledge`, { method: 'POST' })
      removeAlert(active.id)
      channelRef.current?.postMessage({ acknowledgedId: active.id })
    } catch (errorValue) {
      console.warn('[order-alert] acknowledge failed:', errorValue)
      setAcknowledging(false)
      setError(true)
    }
  }

  if (!active) return null

  const code = typeof metadata.code === 'string' ? metadata.code : '—'
  const customer = typeof metadata.contactName === 'string' ? metadata.contactName : t('admin.order_alert.guest')
  const phone = typeof metadata.contactPhone === 'string' ? metadata.contactPhone : ''
  const total = typeof metadata.total === 'number' ? metadata.total : Number(metadata.total ?? 0)
  const currency = typeof metadata.currency === 'string' ? metadata.currency : 'VND'
  const itemCount = typeof metadata.itemCount === 'number' ? metadata.itemCount : Number(metadata.itemCount ?? 0)
  const isPickup = metadata.fulfillment === 'pickup'

  return (
    <section
      role="alertdialog"
      aria-modal="false"
      aria-labelledby="new-order-alert-title"
      className="fixed inset-x-3 bottom-3 z-[100] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[430px]"
    >
      <div className="relative overflow-hidden border border-orange-100 bg-white shadow-[0_24px_70px_-18px_rgba(16,24,40,0.38)]">
        <div className="absolute inset-y-0 left-0 w-1.5 bg-orange-500" />
        <div className="absolute -right-14 -top-16 h-36 w-36 rounded-full bg-orange-50" />

        <div className="relative px-5 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5">
          <div className="flex items-start gap-4">
            <div className="relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center bg-orange-500 text-white shadow-lg shadow-orange-200">
              <span className="absolute -inset-1 animate-ping border border-orange-300 opacity-40" />
              <svg className="relative h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 8h12l-1 12H7L6 8Z" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                <path d="M9.5 13h5" />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-600">
                    {t('admin.order_alert.eyebrow')}
                  </p>
                  <h2 id="new-order-alert-title" className="mt-1 text-xl font-bold leading-tight text-gray-900">
                    {t('admin.order_alert.title')}
                  </h2>
                </div>
                {alerts.length > 1 && (
                  <span className="shrink-0 bg-error-50 px-2.5 py-1 text-xs font-bold text-error-600">
                    +{alerts.length - 1}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {formatDate(active.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 border-y border-gray-100 bg-gray-25">
            <div className="border-b border-r border-gray-100 px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{t('admin.order_alert.order')}</p>
              <p className="mt-1 truncate text-sm font-bold text-gray-900">#{code}</p>
            </div>
            <div className="border-b border-gray-100 px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{t('admin.order_alert.total')}</p>
              <p className="mt-1 truncate text-sm font-bold text-orange-600">{formatCurrency(total, currency, locale)}</p>
            </div>
            <div className="border-r border-gray-100 px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{t('admin.order_alert.customer')}</p>
              <p className="mt-1 truncate text-sm font-semibold text-gray-800">{customer}</p>
              {phone && <p className="truncate text-xs text-gray-500">{phone}</p>}
            </div>
            <div className="px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{t('admin.order_alert.fulfillment')}</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {isPickup ? t('admin.order_alert.pickup') : t('admin.order_alert.delivery')}
              </p>
              <p className="text-xs text-gray-500">
                {t('admin.order_alert.items').replace('{{count}}', String(itemCount))}
              </p>
            </div>
          </div>

          {error && (
            <p className="mt-3 bg-error-50 px-3 py-2 text-xs font-medium text-error-700">
              {t('admin.order_alert.error')}
            </p>
          )}

          <div className="mt-5 grid grid-cols-[0.9fr_1.1fr] gap-3">
            <button
              type="button"
              onClick={() => active.actionUrl && router.push(active.actionUrl)}
              className="min-h-11 border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              {t('admin.order_alert.view')}
            </button>
            <button
              type="button"
              onClick={() => void acknowledge()}
              disabled={acknowledging}
              className="min-h-11 bg-orange-600 px-4 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-500 disabled:cursor-wait disabled:opacity-70"
            >
              {acknowledging ? t('admin.order_alert.confirming') : t('admin.order_alert.confirm')}
            </button>
          </div>

          <p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-gray-500">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-error-500" />
            {t('admin.order_alert.sound_hint')}
          </p>
        </div>
      </div>
    </section>
  )
}
