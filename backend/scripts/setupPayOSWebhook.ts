import { env } from '@/config/env'
import { getPayOSClient } from '@/lib/payos'

async function main() {
  const payos = getPayOSClient()
  if (!payos) throw new Error('payOS is not configured or BANK_PAYMENT_PROVIDER is not payos.')
  const webhookUrl = env.PAYOS_WEBHOOK_URL.trim()
    || `${env.PUBLIC_APP_URL.replace(/\/$/, '')}/api/payments/payos/webhook`
  const result = await payos.webhooks.confirm(webhookUrl)
  console.log(`payOS webhook confirmed: ${result.webhookUrl}`)
  console.log(`Receiving account: ${result.accountName} - ${result.accountNumber}`)
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
