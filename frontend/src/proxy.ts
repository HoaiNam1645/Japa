import { NextResponse, type NextRequest } from 'next/server'
import { getSession } from '@/lib/serverAuth'

// Server-side gate for /admin/*: the page must not even be served (HTTP 200)
// to visitors without an admin/staff session.
//   - not logged in → 401 + the /unauthorized page
//   - logged in, wrong role → 403 + the /forbidden page
export async function proxy(request: NextRequest) {
  const { role, setCookies } = await getSession(request)

  let response: NextResponse
  if (role === 'admin' || role === 'staff') {
    response = NextResponse.next()
  } else {
    const target = request.nextUrl.clone()
    target.pathname = role ? '/forbidden' : '/unauthorized'
    target.search = role ? '' : `?next=${encodeURIComponent(request.nextUrl.pathname)}`
    response = NextResponse.rewrite(target, { status: role ? 403 : 401 })
  }

  response.headers.set('Cache-Control', 'private, no-store')
  for (const cookie of setCookies) response.headers.append('Set-Cookie', cookie)
  return response
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
