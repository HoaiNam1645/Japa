import 'server-only'
import { hasRole } from '@/lib/serverAuth'

export async function isBlogAdmin(request: Request): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true
  return hasRole(request, ['admin', 'staff'])
}
