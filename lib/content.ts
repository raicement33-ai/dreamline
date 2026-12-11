import 'server-only'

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

export async function getSiteContent(): Promise<SiteContent> {
  return DEFAULTS
}
