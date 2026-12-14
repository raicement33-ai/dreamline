import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const ACCESS_DAYS = 30

function secret() {
  const s = process.env.BETTER_AUTH_SECRET
  if (!s) {
    // Fallback to a default secret for development/testing
    // In production, BETTER_AUTH_SECRET should be set
    console.warn('[booking-access] BETTER_AUTH_SECRET not configured, using fallback')
    return 'dreamline-express-fallback-secret-min-32-chars'
  }
  return s
}

const cookieName = (ref: string) => `dlb_${ref}`

function sign(ref: string, exp: number) {
  return createHmac('sha256', secret()).update(`booking:${ref}:${exp}`).digest('base64url')
}

export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function newAccessToken() {
  const token = randomBytes(24).toString('base64url')
  return { token, hash: hashToken(token) }
}

export function tokenMatches(token: string, hash: string) {
  const a = Buffer.from(hashToken(token))
  const b = Buffer.from(hash)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function grantBookingAccess(ref: string) {
  const exp = Math.floor(Date.now() / 1000) + ACCESS_DAYS * 86400
  const store = await cookies()
  store.set(cookieName(ref), `${exp}.${sign(ref, exp)}`, {
    httpOnly: true,
    secure: true,
    sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax',
    path: '/',
    maxAge: ACCESS_DAYS * 86400,
  })
}

export async function hasBookingAccess(ref: string) {
  const store = await cookies()
  const value = store.get(cookieName(ref))?.value
  if (!value) return false
  const [expStr, sig] = value.split('.')
  const exp = Number(expStr)
  if (!exp || exp < Date.now() / 1000 || !sig) return false
  const expected = Buffer.from(sign(ref, exp))
  const given = Buffer.from(sig)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function randomCode(length: number = 8) {
  const bytes = randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) out += REF_ALPHABET[bytes[i] % REF_ALPHABET.length]
  return out
}

export function isValidReference(ref: string) {
  return /^DL[A-Z2-9]{8}$/.test(ref)
}
