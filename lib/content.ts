import 'server-only'
import { db } from '@/lib/db'
import { siteContent } from '@/lib/db/schema'
import { connectToDatabase } from '@/lib/db/mongodb'
import { SiteContent as MongoSiteContent } from '@/lib/db/schema-mongodb'

export const CONTENT_KEYS = [
  { key: 'announcement', label: 'Site announcement banner', multiline: true },
  { key: 'hero_title', label: 'Home page headline', multiline: false },
  { key: 'hero_subtitle', label: 'Home page sub-headline', multiline: true },
  { key: 'phone', label: 'Customer care phone', multiline: false },
  { key: 'email', label: 'Customer care email', multiline: false },
  { key: 'address', label: 'Office address', multiline: true },
] as const

export type SiteContent = Record<(typeof CONTENT_KEYS)[number]['key'], string>

const DEFAULTS: SiteContent = {
  announcement: '',
  hero_title: 'Travel Kenya in comfort, from the coast to the lake.',
  hero_subtitle: 'Book Dreamline Express seats online, pick your seat, and pay securely with M-Pesa.',
  phone: '',
  email: '',
  address: '',
}

const useMongoDB = !!process.env.MONGODB_URI

export async function getSiteContent(): Promise<SiteContent> {
  if (!process.env.MONGODB_URI && !process.env.DATABASE_URL) {
    return DEFAULTS
  }

  if (useMongoDB) {
    try {
      await connectToDatabase()
      const rows = await MongoSiteContent.find().lean()
      const out = { ...DEFAULTS }
      for (const r of rows) if (r.key in out) out[r.key as keyof SiteContent] = r.value
      return out
    } catch (error) {
      console.error('[getSiteContent] MongoDB error:', error)
      return DEFAULTS
    }
  }

  try {
    const rows = await db.select().from(siteContent)
    const out = { ...DEFAULTS }
    for (const r of rows) if (r.key in out) out[r.key as keyof SiteContent] = r.value
    return out
  } catch (error) {
    console.error('[getSiteContent] PostgreSQL error:', error)
    return DEFAULTS
  }
}
