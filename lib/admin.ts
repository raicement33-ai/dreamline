import 'server-only'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth, adminEmails } from '@/lib/auth'

export async function getAdminSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  const role = (session.user as { role?: string }).role
  // Both the stored role and the current allowlist must agree, so removing an
  // email from ADMIN_EMAILS revokes access immediately.
  if (role !== 'admin' || !adminEmails().includes(session.user.email.toLowerCase())) return null
  return session
}

export async function requireAdmin() {
  const session = await getAdminSession()
  if (!session) throw new Error('Unauthorized')
  return session
}

export async function requireAdminPage() {
  const session = await getAdminSession()
  if (!session) redirect('/sign-in')
  return session
}
