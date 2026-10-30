# payOS setup

payOS is the primary bank-payment provider. SePay remains in the codebase as a
fallback and is disabled automatically while `BANK_PAYMENT_PROVIDER=payos`.

## Environment

```env
BANK_PAYMENT_PROVIDER=payos
PAYOS_CLIENT_ID=replace-me
PAYOS_API_KEY=replace-me
PAYOS_CHECKSUM_KEY=replace-me
PAYOS_WEBHOOK_URL=https://japa.vn/api/payments/payos/webhook
PAYOS_AMOUNT_TOLERANCE_VND=0
```

Get the three credentials from the payment channel in `https://my.payos.vn`.
The bank account is linked in payOS/Cas, not in JAPA Admin settings.

## Database

Deploy the Prisma migration before enabling payOS:

```bash
npx prisma migrate deploy
```

## Register webhook

After the public backend is running with the payOS environment variables:

```bash
npx tsx scripts/setupPayOSWebhook.ts
```

The endpoint is `POST /api/payments/payos/webhook`. Incoming payloads are
verified using the payOS checksum key before an order can be marked as paid.

## Rollback to SePay

Keep the old SePay environment variables and set:

```env
BANK_PAYMENT_PROVIDER=sepay
```

No code rollback or database rollback is required.
