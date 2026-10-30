import 'server-only'

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? 'http://127.0.0.1:4000'

export async function isBlogAdmin(request: Request): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true
  const cookie = request.headers.get('cookie')
  if (!cookie) return false
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { cookie },
      cache: 'no-store',
    })
    if (!response.ok) return false
    const data = (await response.json()) as { user?: { role?: string } }
    return data.user?.role === 'admin' || data.user?.role === 'staff'
  } catch {
    return false
  }
}
