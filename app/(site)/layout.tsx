import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getSiteContent } from '@/lib/content'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let content
  try {
    content = await getSiteContent()
  } catch (error) {
    console.error('[SiteLayout] Failed to load site content:', error)
    content = {
      announcement: '',
      hero_title: 'Travel Kenya in comfort, from the coast to the lake.',
      hero_subtitle: 'Book Dreamline Express seats online, pick your seat, and pay securely with M-Pesa.',
      phone: '',
      email: '',
      address: '',
    }
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader announcement={content.announcement} phone={content.phone} />
      <main className="flex-1">{children}</main>
      <SiteFooter content={content} />
    </div>
  )
}
