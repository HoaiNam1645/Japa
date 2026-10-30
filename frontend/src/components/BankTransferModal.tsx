'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import type { Locale } from '@/i18n/dictionary'
import { formatCurrency } from '@/lib/currency'
import type { StoreSettings } from '@/lib/storeApi'

const MAX_BYTES = 8 * 1024 * 1024 // 8MB — khớp giới hạn route handler
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']

interface Props {
  store:      StoreSettings
  amount:     number
  /** Nội dung chuyển khoản khách ghi vào Verwendungszweck (vd "sđt - tên"). */
  transferContent?: string
  /**
   * Gọi khi khách đã upload ảnh chứng từ + bấm "Xác nhận".
   * Nhận URL ảnh (dạng /banking/xxx) đã upload lên public/banking.
   */
  onConfirm:  (proofUrl: string) => Promise<void> | void
  onClose:    () => void
  submitting?: boolean
  errorText?:  string | null
}

const BANK_TRANSFER_COPY = {
  vi: {
    title: 'Chuyển khoản ngân hàng', stepHint1: 'Bước 1/2 — Sao chép thông tin và chuyển khoản', stepHint2: 'Bước 2/2 — Tải biên lai lên',
    bankName: 'Ngân hàng', accountName: 'Chủ tài khoản', accountNo: 'Số tài khoản', amount: 'Số tiền', reference: 'Nội dung chuyển khoản',
    nextBtn: 'Tôi đã chuyển khoản →', uploadLabel: 'Biên lai chuyển khoản', uploadHint: 'Ảnh chụp màn hình/ảnh biên lai (JPG, PNG, WebP · tối đa 8 MB).',
    choose: 'Chọn ảnh', change: 'Thay đổi', remove: 'Xóa', uploading: 'Đang tải lên…', back: '← Quay lại',
    confirm: 'Xác nhận và đặt món', submitting: 'Đang xử lý…', proofRequired: 'Vui lòng tải lên biên lai chuyển khoản.',
    tooLarge: 'Tệp quá lớn (tối đa 8 MB).', badType: 'Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.', uploadFailed: 'Tải lên thất bại. Vui lòng thử lại.',
  },
  de: {
    title: 'Banküberweisung', stepHint1: 'Schritt 1/2 — Daten kopieren & überweisen', stepHint2: 'Schritt 2/2 — Beleg hochladen',
    bankName: 'Bank', accountName: 'Kontoinhaber', accountNo: 'Kontonummer / IBAN', amount: 'Betrag', reference: 'Verwendungszweck',
    nextBtn: 'Ich habe überwiesen →', uploadLabel: 'Überweisungsbeleg', uploadHint: 'Screenshot/Foto der Überweisung (JPG, PNG, WebP · max. 8 MB).',
    choose: 'Bild auswählen', change: 'Ändern', remove: 'Entfernen', uploading: 'Wird hochgeladen…', back: '← Zurück',
    confirm: 'Bestätigen & bestellen', submitting: 'Wird verarbeitet…', proofRequired: 'Bitte lade einen Überweisungsbeleg hoch.',
    tooLarge: 'Datei zu groß (max. 8 MB).', badType: 'Nur Bilddateien (JPG, PNG, WebP).', uploadFailed: 'Upload fehlgeschlagen. Bitte erneut versuchen.',
  },
  en: {
    title: 'Bank transfer', stepHint1: 'Step 1/2 — Copy details & transfer', stepHint2: 'Step 2/2 — Upload receipt',
    bankName: 'Bank', accountName: 'Account holder', accountNo: 'Account number / IBAN', amount: 'Amount', reference: 'Reference',
    nextBtn: 'I have transferred →', uploadLabel: 'Transfer receipt', uploadHint: 'Screenshot/photo of your transfer (JPG, PNG, WebP · max 8 MB).',
    choose: 'Choose image', change: 'Change', remove: 'Remove', uploading: 'Uploading…', back: '← Back',
    confirm: 'Confirm & place order', submitting: 'Submitting…', proofRequired: 'Please upload a transfer receipt.',
    tooLarge: 'File too large (max 8 MB).', badType: 'Images only (JPG, PNG, WebP).', uploadFailed: 'Upload failed. Please try again.',
  },
  ru: {
    title: 'Банковский перевод', stepHint1: 'Шаг 1 из 2 — Скопируйте реквизиты и выполните перевод', stepHint2: 'Шаг 2 из 2 — Загрузите подтверждение',
    bankName: 'Банк', accountName: 'Получатель', accountNo: 'Номер счёта / IBAN', amount: 'Сумма', reference: 'Назначение платежа',
    nextBtn: 'Я выполнил(а) перевод →', uploadLabel: 'Подтверждение перевода', uploadHint: 'Скриншот или фото перевода (JPG, PNG, WebP · до 8 МБ).',
    choose: 'Выбрать изображение', change: 'Заменить', remove: 'Удалить', uploading: 'Загрузка…', back: '← Назад',
    confirm: 'Подтвердить и оформить заказ', submitting: 'Обработка…', proofRequired: 'Загрузите подтверждение банковского перевода.',
    tooLarge: 'Файл слишком большой (макс. 8 МБ).', badType: 'Допустимы только изображения JPG, PNG или WebP.', uploadFailed: 'Не удалось загрузить файл. Повторите попытку.',
  },
  zh: {
    title: '银行转账', stepHint1: '第 1/2 步 — 复制信息并完成转账', stepHint2: '第 2/2 步 — 上传转账凭证',
    bankName: '开户银行', accountName: '收款人', accountNo: '账号 / IBAN', amount: '金额', reference: '转账附言',
    nextBtn: '我已完成转账 →', uploadLabel: '转账凭证', uploadHint: '请上传转账截图或照片（JPG、PNG、WebP，最大 8 MB）。',
    choose: '选择图片', change: '更换', remove: '删除', uploading: '正在上传…', back: '← 返回',
    confirm: '确认并提交订单', submitting: '正在处理…', proofRequired: '请上传转账凭证。',
    tooLarge: '文件过大（最大 8 MB）。', badType: '仅支持 JPG、PNG 或 WebP 图片。', uploadFailed: '上传失败，请重试。',
  },
  ja: {
    title: '銀行振込', stepHint1: 'ステップ1/2 — 情報をコピーして振り込む', stepHint2: 'ステップ2/2 — 振込明細をアップロード',
    bankName: '銀行名', accountName: '口座名義', accountNo: '口座番号 / IBAN', amount: '金額', reference: '振込名義・備考',
    nextBtn: '振込が完了しました →', uploadLabel: '振込明細', uploadHint: '振込画面のスクリーンショットまたは写真（JPG、PNG、WebP、最大8MB）。',
    choose: '画像を選択', change: '変更', remove: '削除', uploading: 'アップロード中…', back: '← 戻る',
    confirm: '確認して注文する', submitting: '処理中…', proofRequired: '振込明細をアップロードしてください。',
    tooLarge: 'ファイルが大きすぎます（最大8MB）。', badType: 'JPG、PNG、WebP画像のみ対応しています。', uploadFailed: 'アップロードに失敗しました。もう一度お試しください。',
  },
} satisfies Record<Locale, Record<string, string>>

export default function BankTransferModal({
  store, amount, transferContent, onConfirm, onClose, submitting, errorText,
}: Props) {
  const { locale } = useI18n()
  const L = BANK_TRANSFER_COPY[locale]

  const [step, setStep] = useState<1 | 2>(1)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [localErr, setLocalErr] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const busy = uploading || !!submitting

  // ESC closes (when not busy)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, busy])

  // Revoke object URL khi đổi ảnh / unmount (tránh leak memory)
  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }
  }, [previewUrl])

  async function copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(k => (k === key ? null : k)), 1500)
    } catch {
      /* ignore */
    }
  }

  function pickFile(f: File | null) {
    if (!f) return
    if (!ACCEPTED.includes(f.type)) { setLocalErr(L.badType); return }
    if (f.size > MAX_BYTES)         { setLocalErr(L.tooLarge); return }
    setLocalErr(null)
    setPreviewUrl(prev => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(f) })
    setFile(f)
  }

  function clearFile() {
    setPreviewUrl(prev => { if (prev) URL.revokeObjectURL(prev); return null })
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleConfirm() {
    if (!file) { setLocalErr(L.proofRequired); return }
    setLocalErr(null)
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/upload/bank-proof', { method: 'POST', body: fd })
      if (!res.ok) { setLocalErr(L.uploadFailed); return }
      const data = (await res.json()) as { url?: string }
      if (!data.url) { setLocalErr(L.uploadFailed); return }
      await onConfirm(data.url)
    } catch {
      setLocalErr(L.uploadFailed)
    } finally {
      setUploading(false)
    }
  }

  const bank = store.payment
  const amountStr = formatCurrency(amount, store.currency, locale)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      style={{ backgroundColor: 'rgba(20, 20, 19, 0.55)' }}
      onClick={() => { if (!busy) onClose() }}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--customer-panel)] p-6"
        style={{ boxShadow: '0 0 0 1px var(--customer-border), 0 30px 60px rgba(0,0,0,0.20)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <h2 className="font-display text-[var(--customer-text)] text-[20px] font-medium" style={{ lineHeight: 1.2 }}>
            {L.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="-mt-1 -mr-1 w-8 h-8 inline-flex items-center justify-center text-[var(--customer-subtle)] hover:text-[var(--customer-text)] disabled:opacity-40 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="text-[12px] text-[var(--customer-subtle)] mb-5">
          {step === 1 ? L.stepHint1 : L.stepHint2}
        </div>

        {/* STEP 1: thông tin CK — copy từng dòng bằng icon (không dùng QR) */}
        {step === 1 && (
          <div className="space-y-4">
            <div
              className="rounded-xl bg-[var(--customer-field)] p-4 text-[13px]"
              style={{ boxShadow: '0 0 0 1px var(--customer-border-strong)' }}
            >
              <InfoRow label={L.bankName}    value={bank.bankName} />
              <InfoRow
                label={L.accountName}
                value={bank.bankAccountName}
                copyable
                onCopy={(v) => copy(v, 'name')}
                copiedNow={copiedKey === 'name'}
              />
              <InfoRow
                label={L.accountNo}
                value={bank.bankAccountNo}
                copyable
                onCopy={(v) => copy(v.replace(/\s+/g, ''), 'acc')}
                copiedNow={copiedKey === 'acc'}
              />
              <InfoRow
                label={L.amount}
                value={amountStr}
                accent
                copyable
                onCopy={() => copy(String(amount.toFixed(2)), 'amt')}
                copiedNow={copiedKey === 'amt'}
              />
              {transferContent && (
                <InfoRow
                  label={L.reference}
                  value={transferContent}
                  accent
                  copyable
                  onCopy={(v) => copy(v, 'ref')}
                  copiedNow={copiedKey === 'ref'}
                  last
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full bg-[var(--customer-accent)] hover:bg-[var(--customer-accent-hover)] text-[var(--customer-text)] font-medium text-[15px] py-3 rounded-xl transition-colors"
              style={{ boxShadow: '0 0 0 1px var(--customer-accent)' }}
            >
              {L.nextBtn}
            </button>
          </div>
        )}

        {/* STEP 2: upload proof image */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <span className="block text-[10px] uppercase text-[var(--customer-subtle)] font-medium mb-1.5" style={{ letterSpacing: '0.5px' }}>
                {L.uploadLabel}<span className="text-[var(--customer-accent)] ml-0.5">*</span>
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />

              {previewUrl ? (
                <div
                  className="rounded-xl bg-[var(--customer-field)] p-3"
                  style={{ boxShadow: '0 0 0 1px var(--customer-border-strong)' }}
                >
                  <div className="relative w-full rounded-lg overflow-hidden bg-[#f5f4ee]" style={{ maxHeight: 320 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="preview"
                      className="w-full h-auto max-h-[320px] object-contain mx-auto"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[12px] text-[var(--customer-subtle)] truncate max-w-[55%]" title={file?.name}>
                      {file?.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={busy}
                        className="text-[12px] text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] font-medium disabled:opacity-50"
                      >
                        {L.change}
                      </button>
                      <button
                        type="button"
                        onClick={clearFile}
                        disabled={busy}
                        className="text-[12px] text-[var(--customer-subtle)] hover:text-[var(--customer-text)] font-medium disabled:opacity-50"
                      >
                        {L.remove}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl bg-[var(--customer-field)] py-8 px-4 flex flex-col items-center justify-center gap-2 text-center transition-colors hover:bg-[var(--customer-panel-raised)]"
                  style={{ boxShadow: '0 0 0 1px var(--customer-border-strong)' }}
                >
                  <svg className="w-8 h-8 text-[var(--customer-accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span className="text-[14px] text-[var(--customer-text)] font-medium">{L.choose}</span>
                </button>
              )}

              <div className="text-[12px] text-[var(--customer-subtle)] mt-1.5" style={{ lineHeight: 1.5 }}>
                {L.uploadHint}
              </div>
            </div>

            {(localErr || errorText) && (
              <div
                className="rounded-xl px-3.5 py-2.5 text-[13px]"
                style={{ backgroundColor: '#fef3f2', boxShadow: '0 0 0 1px #f4cdca', color: '#b53333' }}
              >
                {localErr ?? errorText}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={busy}
                className="px-4 py-3 rounded-xl text-[14px] text-[var(--customer-muted)] hover:text-[var(--customer-text)] disabled:opacity-50 transition-colors"
              >
                {L.back}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={busy || !file}
                className="flex-1 bg-[var(--customer-accent)] hover:bg-[var(--customer-accent-hover)] disabled:bg-[var(--customer-border-strong)] disabled:text-[var(--customer-subtle)] disabled:cursor-not-allowed text-[var(--customer-text)] font-medium text-[15px] py-3 rounded-xl transition-colors"
                style={{ boxShadow: (!busy && file) ? '0 0 0 1px var(--customer-accent)' : 'none' }}
              >
                {uploading ? L.uploading : submitting ? L.submitting : L.confirm}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoRow({
  label, value, accent, copyable, onCopy, copiedNow, last,
}: {
  label:    string
  value:    string | null
  accent?:  boolean
  copyable?: boolean
  onCopy?:  (v: string) => void
  /** true trong ~1.5s sau khi copy → hiện icon check xanh */
  copiedNow?: boolean
  last?:    boolean
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-2 ${last ? '' : 'border-b border-[var(--customer-border)]'}`}
    >
      <span className="text-[var(--customer-subtle)] text-[12px] uppercase" style={{ letterSpacing: '0.5px' }}>
        {label}
      </span>
      <span className="flex items-center gap-2 min-w-0">
        <span
          className={
            (accent ? 'text-[var(--customer-accent)] font-medium ' : 'text-[var(--customer-text)] ') +
            'text-[14px] truncate text-right'
          }
          title={value ?? ''}
        >
          {value ?? '—'}
        </span>
        {copyable && value && (
          <button
            type="button"
            onClick={() => onCopy?.(value)}
            aria-label="Kopieren"
            className={`shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
              copiedNow ? 'text-[#4a7c2a]' : 'text-[var(--customer-accent)] hover:text-[var(--customer-accent-hover)] hover:bg-[var(--customer-panel)]'
            }`}
          >
            {copiedNow ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>
        )}
      </span>
    </div>
  )
}
