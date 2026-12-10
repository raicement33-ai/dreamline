import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getSiteContent } from '@/lib/content'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent()
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader announcement={content.announcement} phone={content.phone} />
      <main className="flex-1">{children}</main>
      <SiteFooter content={content} />
    </div>
  )
}
