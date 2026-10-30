# SePay setup

The storefront creates an order first, then shows a VietQR image containing the
exact VND amount and a unique `JAPA...` payment reference. SePay calls the webhook
when money reaches the configured bank account. The backend verifies the API key,
transaction ID, account, order reference and amount before changing the order from
`pending_payment` to `paid`.

## Environment

```env
BANK_PAYMENT_PROVIDER=sepay
SEPAY_WEBHOOK_API_KEY=replace-with-a-long-random-secret
# Optional overrides. If omitted, the app uses the bank fields in Admin > Settings.
SEPAY_BANK_CODE=VCB
SEPAY_BANK_NAME=Vietcombank
SEPAY_ACCOUNT_NUMBER=0123456789
SEPAY_ACCOUNT_NAME=NGUYEN VAN A
SEPAY_VND_PER_EUR=27000
SEPAY_AMOUNT_TOLERANCE_VND=0
```

`SEPAY_BANK_CODE` accepts the bank code, BIN, short name or alias supported by
`https://vietqr.app/banks.json`.

If the bank values are managed in Admin > Settings, enter the VietQR bank code
(for example `VCB`, `MB`, `ACB`) in the Bank field and a domestic numeric account
number in the account-number field. Existing IBAN values are intentionally rejected.

## Database

Run `sql/migrations/20261011_sepay.sql` once. It adds the unique transaction index
used to make webhook retries idempotent.

## SePay dashboard

- Event: incoming transfer (`Có tiền vào`)
- Method: `POST`
- Authentication: API Key
- Header sent by SePay: `Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>`
- Content type: `application/json`
- Webhook path: `/api/payments/sepay/webhook`

The endpoint returns HTTP 200 with `{ "success": true }` for valid notifications,
including ignored or duplicate transactions, so SePay does not retry them forever.
