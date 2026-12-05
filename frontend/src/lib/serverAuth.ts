// Server-side session check for the Next.js layer (proxy + route handlers).
// The frontend holds no JWT secret, so it forwards the visitor's cookies to the
// JAPA backend (`GET /api/auth/me`) and trusts that answer.
export const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? 'http://127.0.0.1:4001'

export type Role = 'customer' | 'staff' | 'admin'

export interface SessionResult {
  /** Role of the logged-in user, or null when not authenticated. */
  role: Role | null
  /** Set-Cookie headers to pass back to the browser (when the session was refreshed). */
  setCookies: string[]
}

function forwardHeaders(request: Request, cookie: string): HeadersInit {
  const headers: Record<string, string> = { cookie }
  // Keep the real client IP so backend rate limits stay per-visitor.
  const xff = request.headers.get('x-forwarded-for')
  if (xff) headers['x-forwarded-for'] = xff
  return headers
}

async function fetchRole(request: Request, cookie: string): Promise<Role | null> {
  const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
    headers: forwardHeaders(request, cookie),
    cache: 'no-store',
  })
  if (!res.ok) return null
  const data = (await res.json()) as { user?: { role?: Role } }
  return data.user?.role ?? null
}

/** Replace/add cookies in a Cookie header using Set-Cookie values. */
function mergeCookies(cookie: string, setCookies: string[]): string {
  const jar = new Map<string, string>()
  for (const part of cookie.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k) jar.set(k, v.join('='))
  }
  for (const sc of setCookies) {
    const [pair] = sc.split(';')
    const [k, ...v] = pair.trim().split('=')
    if (k) jar.set(k, v.join('='))
  }
  return [...jar].map(([k, v]) => `${k}=${v}`).join('; ')
}

export async function getSession(request: Request): Promise<SessionResult> {
  const cookie = request.headers.get('cookie') ?? ''
  if (!/(?:^|;\s*)(access_token|refresh_token)=/.test(cookie)) return { role: null, setCookies: [] }

  try {
    const role = await fetchRole(request, cookie)
    if (role) return { role, setCookies: [] }

    // Access token expired (15 min TTL) — try the refresh token once.
    if (!/(?:^|;\s*)refresh_token=/.test(cookie)) return { role: null, setCookies: [] }
    const refreshed = await fetch(`${BACKEND_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: forwardHeaders(request, cookie),
      cache: 'no-store',
    })
    if (!refreshed.ok) return { role: null, setCookies: [] }
    const setCookies = refreshed.headers.getSetCookie()
    const retryRole = await fetchRole(request, mergeCookies(cookie, setCookies))
    return { role: retryRole, setCookies: retryRole ? setCookies : [] }
  } catch {
    return { role: null, setCookies: [] }
  }
}

export async function hasRole(request: Request, roles: Role[]): Promise<boolean> {
  const { role } = await getSession(request)
  return role !== null && roles.includes(role)
}
