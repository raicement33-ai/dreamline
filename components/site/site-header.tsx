import Link from 'next/link'
import { Ticket, Phone, MessageCircle } from 'lucide-react'
import { mainNav } from '@/lib/nav'
import { Logo } from './logo'
import { MobileNav } from './mobile-nav'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'

export function SiteHeader({ announcement, phone }: { announcement?: string; phone?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {announcement ? (
        <div className="bg-blue-600 px-4 py-2 text-center text-xs leading-relaxed text-white md:text-sm">
          {announcement}
        </div>
      ) : null}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-blue-600"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href={`tel:${SUPPORT_PHONE}`}
            className="hidden items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 sm:flex"
          >
            <Phone className="size-4" aria-hidden />
            {SUPPORT_PHONE_FORMATTED}
          </Link>
          <Link
            href="/manage-booking"
            className="hidden items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:flex"
          >
            <Ticket className="size-4" aria-hidden />
            My Booking
          </Link>
          <MobileNav phone={SUPPORT_PHONE_FORMATTED} />
        </div>
      </div>
    </header>
  )
}
