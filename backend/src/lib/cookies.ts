import type { Response } from 'express'
import { env } from '@/config/env'

export const authCookieOpts = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.COOKIE_SECURE ?? env.NODE_ENV === 'production',
  path: '/',
}

const ACCESS_MAX_AGE  = 15 * 60 * 1000              // 15 phút
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000     // 7 ngày

/**
 * Non-secret hint readable by the browser: "this visitor has a session".
 * Lets the frontend skip /auth/me entirely for anonymous visitors (no 401 noise).
 * Holds no token — the real credentials stay in the httpOnly cookies above.
 */
export const SESSION_HINT_COOKIE = 'japa_session'
const hintCookieOpts = { ...authCookieOpts, httpOnly: false }

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie('access_token',  accessToken,  { ...authCookieOpts, maxAge: ACCESS_MAX_AGE  })
  res.cookie('refresh_token', refreshToken, { ...authCookieOpts, maxAge: REFRESH_MAX_AGE })
  res.cookie(SESSION_HINT_COOKIE, '1',      { ...hintCookieOpts, maxAge: REFRESH_MAX_AGE })
}

export function clearAuthCookies(res: Response) {
  res.clearCookie('access_token',  authCookieOpts)
  res.clearCookie('refresh_token', authCookieOpts)
  res.clearCookie(SESSION_HINT_COOKIE, hintCookieOpts)
}
