import Link from 'next/link'
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react'
import { footerNav } from '@/lib/nav'
import type { SiteContent } from '@/lib/content'
import { Logo } from './logo'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'
const WHATSAPP_URL = 'https://wa.me/254733527077'

export function SiteFooter({ content }: { content: SiteContent }) {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:px-6 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Logo inverted />
          <p className="max-w-sm text-sm leading-relaxed text-gray-400">
            Intercity bus travel across Kenya, connecting the coast, Nairobi, the Rift Valley, Nyanza, Western and
            Eastern regions.
          </p>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Phone className="size-4 text-blue-400" aria-hidden />
              <a href={`tel:${SUPPORT_PHONE}`} className="text-sm font-semibold text-white hover:text-blue-400">
                {SUPPORT_PHONE_FORMATTED}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="size-4 text-green-400" aria-hidden />
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green-400">
                WhatsApp Us
              </a>
            </div>
            {content.email ? (
              <div className="flex items-center gap-2">
                <Mail className="size-4 text-blue-400" aria-hidden />
                <a href={`mailto:${content.email}`} className="text-sm hover:text-blue-400">
                  {content.email}
                </a>
              </div>
            ) : null}
            {content.address ? (
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-blue-400" aria-hidden />
                <span className="text-sm">{content.address}</span>
              </div>
            ) : null}
          </div>
        </div>
        {Object.entries(footerNav).map(([title, links]) => (
          <div key={title} className="flex flex-col gap-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-blue-400">{title}</h2>
            <ul className="flex flex-col gap-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-gray-500 md:flex-row md:items-center md:justify-between md:px-6">
          <p>{`© ${new Date().getFullYear()} Dreamline Express. All rights reserved.`}</p>
          <p>Payments are processed by Safaricom M-Pesa. We never ask for your M-Pesa PIN.</p>
        </div>
      </div>
    </footer>
  )
}
