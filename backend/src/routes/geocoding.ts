import { Router } from 'express'
import * as geocodingApi from '@/api/geocoding.api'
import { ah } from '@/lib/asyncHandler'
import { geocodingLimiter } from '@/middleware/rateLimit'

export const geocodingRouter = Router()

geocodingRouter.get('/search', geocodingLimiter, ah(geocodingApi.search))
geocodingRouter.get('/reverse', geocodingLimiter, ah(geocodingApi.reverse))
