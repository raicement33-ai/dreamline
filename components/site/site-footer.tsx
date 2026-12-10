import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { footerNav } from '@/lib/nav'
import type { SiteContent } from '@/lib/content'
import { Logo } from './logo'

export function SiteFooter({ content }: { content: SiteContent }) {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:px-6 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Logo inverted />
          <p className="max-w-sm text-sm leading-relaxed text-ink-foreground/70">
            Intercity bus travel across Kenya, connecting the coast, Nairobi, the Rift Valley, Nyanza, Western and
            Eastern regions.
          </p>
          <ul className="flex flex-col gap-2 text-sm text-ink-foreground/80">
            {content.phone ? (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-accent" aria-hidden />
                <a href={`tel:${content.phone.replace(/\s/g, '')}`} className="hover:text-accent">
                  {content.phone}
                </a>
              </li>
            ) : null}
            {content.email ? (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-accent" aria-hidden />
                <a href={`mailto:${content.email}`} className="hover:text-accent">
                  {content.email}
                </a>
              </li>
            ) : null}
            {content.address ? (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                <span>{content.address}</span>
              </li>
            ) : null}
          </ul>
        </div>
        {Object.entries(footerNav).map(([title, links]) => (
          <div key={title} className="flex flex-col gap-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-accent">{title}</h2>
            <ul className="flex flex-col gap-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-ink-foreground/80 hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-ink-foreground/60 md:flex-row md:items-center md:justify-between md:px-6">
          <p>{`© ${new Date().getFullYear()} Dreamline Express. All rights reserved.`}</p>
          <p>Payments are processed by Safaricom M-Pesa. We never ask for your M-Pesa PIN.</p>
        </div>
      </div>
    </footer>
  )
}
