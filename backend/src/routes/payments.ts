import { Router } from 'express'
import { ah } from '@/lib/asyncHandler'
import * as paymentsApi from '@/api/payments.api'

export const paymentsRouter = Router()

// Primary bank-payment callback. Signature verification is handled by payOS SDK.
paymentsRouter.post('/payos/webhook', ah(paymentsApi.payosWebhook))

// Public callback for SePay. Authentication is handled with the SePay API key.
paymentsRouter.post('/sepay/webhook', ah(paymentsApi.sepayWebhook))
